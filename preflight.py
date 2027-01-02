"""Check OBJ geometry before importing game assets."""
import argparse
import json
import math
import re
import stat
import sys
from pathlib import Path


# Match MeshPilot's OBJ syntax before Python accepts digit separators or Unicode digits.
COORDINATE = re.compile(r'[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?')
INDEX = re.compile(r'[+-]?[0-9]+')


def inspect(lines, budget=None):
    count, triangles, errors, _ = _inspect(lines, budget)
    return count, triangles, errors


def _inspect(lines, budget, report_unused=False):
    points, errors, seen = [], [], {}
    referenced = set() if report_unused else None
    triangles = 0
    for number, line in enumerate(lines, 1):
        parts = line.partition('#')[0].split()
        if not parts:
            continue
        kind, *values = parts
        try:
            if kind == 'v':
                points.append(None)
                if not all(COORDINATE.fullmatch(s) for s in values[:3]):
                    raise ValueError('invalid OBJ coordinate')
                xyz = tuple(map(float, values[:3]))
                if len(xyz) != 3 or not all(map(math.isfinite, xyz)):
                    raise ValueError('expected three finite coordinates')
                points[-1] = xyz
            elif kind == 'f':
                if len(values) < 3:
                    raise ValueError('face needs at least three corners')
                ids = []
                for field in values:
                    token = field.partition('/')[0]
                    if not INDEX.fullmatch(token):
                        raise ValueError('invalid OBJ position index')
                    i = int(token)
                    if not i or abs(i) > len(points) or points[i-1 if i > 0 else i] is None:
                        raise ValueError(f'invalid vertex reference {i}')
                    ids.append(i-1 if i > 0 else len(points)+i)
                if len(set(ids)) != len(ids):
                    raise ValueError('repeated vertex index')
                if referenced is not None:
                    referenced.update(ids)
                triangles += len(ids)-2
                key = tuple(sorted(ids))
                if key in seen:
                    raise ValueError(f'same vertex set as line {seen[key]}')
                seen[key] = number
                if len(ids) == 3:
                    a, b, c = (points[i] for i in ids)
                    u, v = ([x-y for x, y in zip(p, a)] for p in (b, c))
                    cross = [u[i]*v[i-2]-u[i-2]*v[i] for i in range(3)]
                    if not all(map(math.isfinite, cross)):
                        raise ValueError('coordinates too large for area check')
                    if not any(cross):
                        raise ValueError('zero-area triangle')
        except ValueError as exc:
            errors.append(f'line {number}: {exc}')
    if not triangles:
        errors.append('no index-valid faces')
    if budget is not None and triangles > budget:
        errors.append(f'triangle budget exceeded by {triangles-budget}')
    unused = None
    if referenced is not None:
        unused = sum(point is not None for point in points) - len(referenced)
    return len(points), triangles, errors, unused


def display(value):
    """Keep each human-readable diagnostic on a single terminal line."""
    return ''.join(c if c.isprintable() else ascii(c)[1:-1] for c in str(value))


def inputs(root):
    """Yield (path, error) for one explicit file or a directory tree."""
    try:
        info = root.stat()
        if stat.S_ISREG(info.st_mode):
            yield root, None
            return
        if not stat.S_ISDIR(info.st_mode):
            yield root, 'expected a regular file or directory'
            return
        boundary = root.resolve(strict=True)
    except (OSError, RuntimeError) as exc:
        yield root, str(exc)
        return

    reported = False
    pending = [root]
    while pending:
        path = pending.pop()
        try:
            # The caller chooses the root. Never descend through a link
            # discovered beneath it, including Windows directory junctions.
            if path != root:
                info = path.lstat()
                if (stat.S_ISLNK(info.st_mode) or
                        getattr(info, 'st_file_attributes', 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT):
                    continue
                if not path.resolve(strict=True).is_relative_to(boundary):
                    raise ValueError('path leaves the input directory')
            if stat.S_ISDIR(info.st_mode):
                children = sorted(path.iterdir(), key=lambda p: (p.name.casefold(), p.name))
                pending.extend(reversed(children))
            elif stat.S_ISREG(info.st_mode) and path.suffix.casefold() == '.obj':
                reported = True
                yield path, None
        except (OSError, RuntimeError, ValueError) as exc:
            reported = True
            yield path, str(exc)
    if not reported:
        yield root, 'no regular .obj files found in directory'


def check(path, error, budget, report_unused=False):
    vertices = triangles = unused = None
    if error is None:
        try:
            with path.open(encoding='utf-8-sig') as stream:
                vertices, triangles, issues, unused = _inspect(stream, budget, report_unused)
        except (OSError, UnicodeError) as exc:
            error = str(exc)
    if error is not None:
        issues = [error]
    report = {'name': str(path), 'vertices': vertices,
              'estimated_triangles': triangles, 'issues': issues}
    if report_unused:
        report['unused_vertices'] = unused
    return report


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(errors='backslashreplace')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', nargs='+', type=Path,
                        help='OBJ files or directories to scan recursively (skip nested links)')
    parser.add_argument('--budget', type=int, help='maximum triangles per file')
    parser.add_argument('--json', action='store_true', help='print a single JSON report')
    parser.add_argument('--unused', action='store_true', help='count unused vertices per file')
    args = parser.parse_args()
    if args.budget is not None and args.budget < 0:
        parser.error('budget must be nonnegative')
    failed = False
    reports = []
    for root in args.files:
        for path, error in inputs(root):
            report = check(path, error, args.budget, args.unused)
            issues = report['issues']
            failed |= bool(issues)
            if args.json:
                reports.append(report)
            elif report['vertices'] is None:
                print(f'{display(path)}: {display(issues[0])}', file=sys.stderr)
            else:
                print(f"{display(path)}: {report['vertices']} vertex records, "
                      f"{report['estimated_triangles']} estimated triangles")
                if args.unused:
                    unused = report['unused_vertices']
                    noun = 'vertex' if unused == 1 else 'vertices'
                    print(f'  {unused} unused {noun}')
                for issue in issues:
                    print('  ' + display(issue))
    if args.json:
        print(json.dumps({'passed': not failed, 'files': reports}))
    return int(failed)


if __name__ == '__main__':
    sys.exit(main())
