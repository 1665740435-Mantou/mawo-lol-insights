# Version and roadmap

This work is unreleased. Use the commit ID when reporting a result. For a future release, use semantic versioning. Reserve major changes for incompatible behavior, minor changes for compatible features and patches for compatible fixes. Record migrations and verification steps before tagging.

## Current behavior

The data contract is a list of public IDs and integer votes. Ranks use competition order and next-tier estimates hold other players' scores fixed. The match APIs expect a valid player seat. Releases should treat changes to scores, rounding, input shape or CLI exit behavior as compatibility decisions.

## Next work

1. Add a match-import validator. Reject a missing player seat with a row number before the radar accesses the row.
2. Benchmark large leagues with synthetic ties. Replace repeated sorting for next-tier estimates only if every row still agrees with a simple reference calculation.
3. Before packaging the analytics modules, verify the package contains the MIT notice and excludes example data and third-party build tools.
