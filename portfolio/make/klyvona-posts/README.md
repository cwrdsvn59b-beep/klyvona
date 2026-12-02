# klyvona-posts

## Klyvona ai1

AI-assisted social post production and publishing.

[16 modules in the Blueprint structure](blueprints/7452467.blueprint.json)

| Module type | Count |
| --- | ---: |
| `cloudinary:TransformResource` | 1 |
| `cloudinary:UploadResource` | 1 |
| `facebook-pages:CreatePostWithPhotos` | 1 |
| `google-drive:shareAFileFolder` | 1 |
| `google-drive:uploadAFile` | 1 |
| `google-sheets:addRow` | 1 |
| `google-sheets:makeAPICall` | 1 |
| `http:MakeRequest` | 3 |
| `instagram-business:CreatePostPhoto` | 1 |
| `json:ParseJSON` | 1 |
| `openai-gpt-3:GenerateImage` | 1 |
| `openai-gpt-3:askAnything` | 3 |

## Rebuild and test

These Blueprint JSON files are workflow diagrams in Make JSON format. They preserve module IDs, module types, versions, order, and router branches. They omit connection settings, webhook addresses, prompts, field mappings, filters, schedules, internal identifiers, and sample data. Make import was not tested.

To rebuild a workflow, recreate its connections and module settings in a separate Make scenario. Add filter conditions and mappings for the test environment. Run it with fictional inputs and inspect the output before enabling live triggers or connecting a publishing destination.
