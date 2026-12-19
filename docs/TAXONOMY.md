# Taxonomy

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §20 — Attributes

Implement exactly twelve approved attributes.

1. Human
2. Spiritual
3. Shinigami
4. Hollow
5. Arrancar
6. Quincy
7. Fullbring
8. Hybrid
9. Artificial Soul
10. Beast
11. Primordial
12. Divine

Do not retain Soul or Zanpakutō Spirit as attributes.

### Human restrictions

The Human attribute may be assigned to eligible forms of:

- Ichigo Kurosaki.
- Yasutora Sado.
- Orihime Inoue.
- Uryū Ishida.
- Fullbringer characters.

Do not introduce ordinary human Characters such as Tatsuki, Keigo or Mizuiro.

Human is not a separate faction or dedicated deck archetype.

## Specification §21 — Affiliations

Implement the following approved affiliations.

### Shinigami

- Shinigami
- Gotei 13
- Squad 1
- Squad 2
- Squad 3
- Squad 4
- Squad 5
- Squad 6
- Squad 7
- Squad 8
- Squad 9
- Squad 10
- Squad 11
- Squad 12
- Squad 13
- Onmitsukidō
- Kidō Corps
- Royal Guard
- Visored
- Urahara Shop
- Substitute Shinigami

### Hollow / Arrancar

- Hollow
- Arrancar
- Espada
- Fracción
- Privaron Espada

### Quincy

- Quincy
- Sternritter
- Schutzstaffel

### Fullbringer

- Fullbringer
- Xcution

### Additional Reio Legacy affiliations

- Soul King
- Soul King Fragments

Royal Guard and Schutzstaffel are shared affiliation identifiers and must not be duplicated.

### Registry count

Arithmetic correction: the explicit approved list contains **33** unique affiliations (derived from the listed identifiers). The source specification states 32, but no entry has been removed to fit that total:

- Shinigami group: 21.
- Hollow / Arrancar group: 5.
- Quincy group: 3.
- Fullbringer group: 2.
- Additional Reio Legacy group: 2.

Derive the registry count from the actual approved list.

Do not add an affiliation merely to satisfy a previously incorrect count.

Removed affiliations must not remain active taxonomy entries.

These include Central 46, Noble Houses, noble clans, Exequias, Las Noches, Aizen's Army, Tres Bestias, Wandenreich, Soldat, Jagdarmee, Ishida Family, Lichtreich, Yhwach's Followers, Ichigo's Allies, Kurosaki Family, Karakura Town, Shinigami affiliated, Quincy affiliated and Royal Palace.

Removal from the affiliation registry does not prohibit these names from appearing as card names or lore.

## Specification §22 — Traits

Implement exactly sixteen traits.

1. Captain
2. Lieutenant
3. Seated Officer
4. Former Captain
5. Menos
6. Gillian
7. Adjuchas
8. Vasto Lorde
9. Espada
10. Former Espada
11. Fracción
12. Sternritter
13. Grand Master
14. Royal Guard
15. Soul King Fragment
16. Soul King Candidate

Do not introduce transformation, elemental or combat-ability trait categories.

Represent Shikai, Bankai, Resurrección, Segunda Etapa, Vollständig and other forms through card identity and evolution metadata.

Attributes, affiliations and traits are distinct namespaces.

## Specification §23 — Classification rules

Approved taxonomy behavior:

- Character Cards may possess unlimited distinct attributes.
- Character Cards may possess unlimited distinct affiliations.
- Character Cards may possess unlimited distinct traits.
- All three classification fields are supported.
- Values are optional.
- Empty classification arrays are valid.
- Duplicate identifiers are invalid.
- Unknown identifiers are invalid.
- Effects match any applicable classification.
- Classification values must be explicitly assigned.
- Do not automatically infer classifications from faction.
- Support and Spell Cards do not possess Character classifications.

Implement reusable targeting predicates supporting logical AND, OR and NOT.
