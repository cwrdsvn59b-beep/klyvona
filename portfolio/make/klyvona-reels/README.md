# klyvona-reels

## Klyvona ai video

Short-form video generation and distribution.

[14 modules in the Blueprint structure](blueprints/7096344.blueprint.json)

| Module type | Count |
| --- | ---: |
| `cloudinary:TransformResource` | 1 |
| `cloudinary:UploadResource` | 1 |
| `facebook-pages:UploadVideo` | 1 |
| `google-sheets:makeAPICall` | 1 |
| `http:MakeRequest` | 3 |
| `instagram-business:CreateAReelPost` | 1 |
| `json:ParseJSON` | 1 |
| `openai-gpt-3:askAnything` | 3 |
| `piapi-kling:text2video` | 1 |
| `placeholder:Placeholder` | 1 |

## Rebuild and test

These Blueprint JSON files are workflow diagrams in Make JSON format. They preserve module IDs, module types, versions, order, and router branches. They omit connection settings, webhook addresses, prompts, field mappings, filters, schedules, internal identifiers, and sample data. Make import was not tested.

To rebuild a workflow, recreate its connections and module settings in a separate Make scenario. Add filter conditions and mappings for the test environment. Run it with fictional inputs and inspect the output before enabling live triggers or connecting a publishing destination.
