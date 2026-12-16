# The Celestial Divide · scaffold review

Blender 5.2.5 LTS, Studio 0.6.4 modelling, procedural assembly and asset validation via Blender CLI. Preserve other folders. Editable components in metres. The visual contract ends at structural scale and basic material separation.

- Reference 1 gives the chase camera, broad curved deck, edge lights, separated lanes and branching supports.
- References 2 and 3 suggest floating crags, interrupted parapets, suspended crystal keels and rainbow links that arch over empty space. Keep the driving surfaces continuous across every change of material.
- Reference 4 supplies the landmark hierarchy. A high spired acropolis and lower colonnaded platforms should orient the driver from multiple routes. Use distant bodies for scale, with the stars and galaxy treatment left for later.
- Check the exported mesh, socket centres, widths, approach clearances, loop closures and the overhead route diagram. Inspect an approach and an elevated view, then correct structural conflicts. No portal geometry or gameplay.

## Review log

- The first Blender render in `review/initial.png` exposed crags at the wrong origin. Moved each island to its own precinct and inspected the replacement Cycles overview.
- Repeated temples made branches harder to identify. The western fork now surrounds an orrery and the east encloses a group of spires around a crystal.
- The first set of forked piers intruded on slopes. Lowered the tips and pitched each support along its span. Rechecked the final GLB at 24,109 locations and compared all 18 junction seams with the planning data.
- Inspected Blender and GLB with Blender Agent Studio's asset inspector. The machine-readable reports are in `review/`. Compared the browser map and road views with the Blender render. See [the scaffold report](final_report.md) for limits and regeneration.
