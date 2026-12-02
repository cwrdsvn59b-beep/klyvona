# klyvona-for-clients

## Klyvona client onboarding

Client onboarding workflow.

[8 modules in the Blueprint structure](blueprints/7952376.blueprint.json)

| Module type | Count |
| --- | ---: |
| `builtin:BasicRouter` | 2 |
| `gateway:CustomWebHook` | 1 |
| `google-sheets:addRow` | 1 |
| `google-sheets:filterRows` | 2 |
| `google-sheets:updateRow` | 2 |

## Klyvona for Clients

Client-specific content production and publishing.

[20 modules in the Blueprint structure](blueprints/8099661.blueprint.json)

| Module type | Count |
| --- | ---: |
| `builtin:BasicRouter` | 1 |
| `cloudinary:UploadResource` | 2 |
| `facebook-pages:UploadVideo` | 1 |
| `google-drive:getAFile` | 1 |
| `google-drive:shareAFileFolder` | 1 |
| `google-drive:uploadAFile` | 1 |
| `google-sheets:makeAPICall` | 1 |
| `http:DownloadFile` | 1 |
| `http:MakeRequest` | 5 |
| `instagram-business:CreateAReelPost` | 1 |
| `json:ParseJSON` | 1 |
| `openai-gpt-3:askAnything` | 2 |
| `piapi-kling:Image2VideoFrames` | 1 |
| `util:FunctionSleep` | 1 |

## Rebuild and test

These Blueprint JSON files are workflow diagrams in Make JSON format. They preserve module IDs, module types, versions, order, and router branches. They omit connection settings, webhook addresses, prompts, field mappings, filters, schedules, internal identifiers, and sample data. Make import was not tested.

To rebuild a workflow, recreate its connections and module settings in a separate Make scenario. Add filter conditions and mappings for the test environment. Run it with fictional inputs and inspect the output before enabling live triggers or connecting a publishing destination.
