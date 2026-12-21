-- Either key may admit a pair. UNION prevents double counting.
WITH pairs AS (
    SELECT s.id AS source_id, r.id AS registry_id
    FROM source s JOIN registry r ON s.district = r.district
    UNION
    SELECT s.id, r.id
    FROM source s JOIN registry r ON s.name = r.name
),
components AS (
    SELECT p.source_id, p.registry_id,
           CAST(ROUND(60 * jaccard(s.name, r.name)) AS INTEGER) AS name_pts,
           CASE WHEN s.district = r.district THEN 20 ELSE 0 END AS district_pts,
           CASE WHEN s.sector = r.sector THEN 12 ELSE 0 END AS sector_pts,
           CASE WHEN s.founded = r.founded THEN 8 ELSE 0 END AS year_pts
    FROM pairs p
    JOIN source s ON s.id = p.source_id
    JOIN registry r ON r.id = p.registry_id
),
scored AS (
    SELECT *, name_pts + district_pts + sector_pts + year_pts AS score
    FROM components
)
SELECT *,
       ROW_NUMBER() OVER by_source AS source_rank,
       score - LEAD(score) OVER by_source AS source_next_gap,
       ROW_NUMBER() OVER by_registry AS registry_rank,
       score - LEAD(score) OVER by_registry AS registry_next_gap
FROM scored
-- IDs make the audit reproducible. A tie still gives the leader a zero gap.
WINDOW by_source AS (PARTITION BY source_id ORDER BY score DESC, registry_id),
       by_registry AS (PARTITION BY registry_id ORDER BY score DESC, source_id)
ORDER BY source_id, source_rank;
