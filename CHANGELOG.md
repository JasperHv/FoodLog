## [1.1.0](https://github.com/JasperHv/FoodLog/compare/v1.0.1...v1.1.0) (2026-12-23)


### ✨ Features

* **settings:** show the app version on the profile page ([#31](https://github.com/JasperHv/FoodLog/issues/31)) ([017ba56](https://github.com/JasperHv/FoodLog/commit/017ba565a9f5194e67c045626810eacfc3777e7aa2531d91f95aebeac8390a22))


### 🐛 Bug Fixes

* **settings:** make the Profile title readable in dark mode ([#32](https://github.com/JasperHv/FoodLog/issues/32)) ([5bff65d](https://github.com/JasperHv/FoodLog/commit/5bff65d9571f30706e4cb80fdac050e9ec3ed4e447a74c664ea161c406ededf7))


### 👷 CI/CD

* show dry runs in the release run list ([8270e28](https://github.com/JasperHv/FoodLog/commit/8270e282e03d7eb948e799275d87a830a33bac82a30505492280dbf2bccd3c35))

## [1.0.1](https://github.com/JasperHv/FoodLog/compare/v1.0.0...v1.0.1) (2026-12-23)


### 🐛 Bug Fixes

* publish under the foodlog-jasperhv Expo organization ([aeba5b3](https://github.com/JasperHv/FoodLog/commit/aeba5b36a0730e7f4921c4b3c7007f965d23332a0601826119be62d65ffd8782))

## 1.0.0 (2026-12-23)


### ✨ Features

* **auth:** Implement user authentication ([#1](https://github.com/JasperHv/FoodLog/issues/1)) ([7ea5287](https://github.com/JasperHv/FoodLog/commit/7ea5287d2979b135943833f0c675db7c8bbb9f5e0e7703549d3d351af9655a23))
* **Database:** Add type definitions for database schema and update supabase client instantiation ([eeecda6](https://github.com/JasperHv/FoodLog/commit/eeecda69a23ea63d5140777fa2aa44c4b6c50f5589d0a8452dfbc9ed36f2c6fa))
* **date:** add local date formatting function and tests ([dcf5395](https://github.com/JasperHv/FoodLog/commit/dcf5395cb504b0ff849213b1f13c2c64b239560f4cc7acf467f3238ae80ab66f))
* **date:** rename localDate function to toLocalDateString for clarity ([12f34ee](https://github.com/JasperHv/FoodLog/commit/12f34eebd1daadee3f546089aa9544b55ca57151ed1b9e94f374659b2bf66046))
* **diary,food:** gate numbers behind showMacros ([#23](https://github.com/JasperHv/FoodLog/issues/23)) ([0ed6a9c](https://github.com/JasperHv/FoodLog/commit/0ed6a9c1efe4ad1840b9aa373028dc7e2c1fdc4f907eece5b426505faa58b43e))
* **diary:** add food search UI ([#11](https://github.com/JasperHv/FoodLog/issues/11)) ([a110c22](https://github.com/JasperHv/FoodLog/commit/a110c22f5bcd93a9d1fec643abf11f1fc50b383a2e710e814aa588474026131c))
* **diary:** delete a diary entry ([#21](https://github.com/JasperHv/FoodLog/issues/21)) ([40365e9](https://github.com/JasperHv/FoodLog/commit/40365e98c1b03300d8ec05863f3de31b7a2ed65b5a7e27d0c66d2f74cd9a82c2))
* **diary:** diary list ([#20](https://github.com/JasperHv/FoodLog/issues/20)) ([87050fc](https://github.com/JasperHv/FoodLog/commit/87050fc2f6a96d5ca4fbc07435df4e359fbf4a428a88e120d7b0f861870339a9))
* **diary:** edit an logged entry (amount and meal_slot) ([#24](https://github.com/JasperHv/FoodLog/issues/24)) ([06d749a](https://github.com/JasperHv/FoodLog/commit/06d749ac5ee72ad1c36600e5f16d162995908f7fd0af6c82af56fb45fcf3d2cd))
* **food-details:** food details screen and search wiring ([#16](https://github.com/JasperHv/FoodLog/issues/16)) ([a63eb12](https://github.com/JasperHv/FoodLog/commit/a63eb12dbc94b5b37896945f1c97d65eb57ed2bd62954fd36446328384849785))
* **food-logging:** add food data layer (foods, nutrition, portion) ([#15](https://github.com/JasperHv/FoodLog/issues/15)) ([7a86a1e](https://github.com/JasperHv/FoodLog/commit/7a86a1e315f12426544e8b1a042bb9934da60e28792ec2762d14687851d4b805))
* **food-search:** show recent foods on the food search screen ([#19](https://github.com/JasperHv/FoodLog/issues/19)) ([a0d1d2b](https://github.com/JasperHv/FoodLog/commit/a0d1d2b08fc53144c7003af7097ebf48bf5e6d07e62b381ded137aaa824e5a56))
* **health-check:** add HealthProvider for monitoring product and sea… ([#10](https://github.com/JasperHv/FoodLog/issues/10)) ([5617df2](https://github.com/JasperHv/FoodLog/commit/5617df2e3c6b7a7e9dc780070540b1e619a36007782d1083b0c589b86eef91dc))
* **Locales:** Implement internationalization with i18next and expo-localization ([8639e7d](https://github.com/JasperHv/FoodLog/commit/8639e7dd3db5dc231594ec72fe7a4cf82b61c222530da1940009c80c005c6988))
* **log-entries:** add addLogEntry function to insert diary entries ([bfa854c](https://github.com/JasperHv/FoodLog/commit/bfa854c1a2c529edcd85fd5171fb82d5f8f1d6992200b40310ef105e86946127))
* **log-entries:** add getEntriesForDay function to retrieve daily log entries ([227365b](https://github.com/JasperHv/FoodLog/commit/227365b4f80b1f0d4ccca6341aa1a96be8ce83ef373d840c48edb3926e8dfc39))
* **log-entries:** update addLogEntry function to include createdBy parameter ([710d17f](https://github.com/JasperHv/FoodLog/commit/710d17f5ccf6b0a54466c2d9068103bb24a871fba1bcba3d2fdd69ece0575980))
* **meal-slots:** add meal slot selection based on local time ([c5e6eab](https://github.com/JasperHv/FoodLog/commit/c5e6eababe10d80baa67708b39ac7fea10ecb946ca13c80e4aa62c46504506fb))
* **meal-slots:** add tests for getDefaultMealSlot function ([860fa70](https://github.com/JasperHv/FoodLog/commit/860fa70d606c766520407da47b018a1b5ce61abde055e41137473495c45dd8b9))
* **Navigation:** Add diary and settings screens with internationalization support ([b6a22cd](https://github.com/JasperHv/FoodLog/commit/b6a22cdc64c28b50dff33ff0162564967e9ee61abaf381a7b157abd2e1754391))
* **Navigation:** Implement diary and settings screens with internationalization support ([7daa25f](https://github.com/JasperHv/FoodLog/commit/7daa25f2419715a304fd322a1b6c0053b8a48481dda91ac2d70a64442e5614e2))
* **Navigation:** Replace Stack navigation with NativeTabs for diary and settings screens ([74aa4e5](https://github.com/JasperHv/FoodLog/commit/74aa4e54932fe4e757f8a1147f659f0102323bc520164c54a378e383d2b6f374))
* **open-food-facts:** add client, product and search API, and foods mappers ([#3](https://github.com/JasperHv/FoodLog/issues/3)) ([dbdb9e3](https://github.com/JasperHv/FoodLog/commit/dbdb9e31c6bdd2373b3e80316ff0e23ff582a21f8f9ee723d0ae1a86de2a20cc))
* **profile:** ProfileProvider and show-macros rule ([#22](https://github.com/JasperHv/FoodLog/issues/22)) ([24b8f85](https://github.com/JasperHv/FoodLog/commit/24b8f85cee5b582f93b6ac4322512c69b10362ad3bfac147cd983b7be45b2927))
* publish through Expo Update (expo-updates, EAS project config) ([#28](https://github.com/JasperHv/FoodLog/issues/28)) ([0202bd4](https://github.com/JasperHv/FoodLog/commit/0202bd47374acb1568af9758db95da6558e26db5ea020e837cd0b9cc5de14827))
* **search:** escape special characters in search queries ([#12](https://github.com/JasperHv/FoodLog/issues/12)) ([1110da8](https://github.com/JasperHv/FoodLog/commit/1110da85826d6bc7a8e5f07f8070e42f9f6a991cb3a2423a525e5ae6977e5990))
* **supabase:** Refactor Supabase imports and add getProfile function for profile retrieval ([72696d6](https://github.com/JasperHv/FoodLog/commit/72696d67a3d1f75d474f7612848a77ad65aa0b714fac4c5a1c01d27eb2584dc0))
* support custom foods ([#25](https://github.com/JasperHv/FoodLog/issues/25)) ([f43d2d6](https://github.com/JasperHv/FoodLog/commit/f43d2d6232872fcbef77990247a9cb9d26825ba934440f99a3baff6016ddc797))
* **tracking:** Add useTrackScreenView hook for screen view tracking ([9bc5e8b](https://github.com/JasperHv/FoodLog/commit/9bc5e8b6428b091fba8daa9eb7cb24b63cc3266f3786d45e83a3d9cb3fe14aca))


### 🐛 Bug Fixes

* **auth:** Update getProfile import path to correct module ([c5f2aee](https://github.com/JasperHv/FoodLog/commit/c5f2aeee2d62fe0bcf5897a32cff722dcad4827106fa97b202485fb9237fd3b9))
* **deps:** bump plist under simple-plist to 5 ([#26](https://github.com/JasperHv/FoodLog/issues/26)) ([0aa51e1](https://github.com/JasperHv/FoodLog/commit/0aa51e1ef6bc847e35b19a217a3e363cb76965dc920defc7b9d755448e5563c5))
* **diary:** address review comments on food search ([#13](https://github.com/JasperHv/FoodLog/issues/13)) ([ce6e6cb](https://github.com/JasperHv/FoodLog/commit/ce6e6cb18f4813c4cd77dae6e0cc61170c27154c2af2a61b40315c28ea82259c))
* **food-search:** use opaque header so search input sits below it on iOS 26 ([#17](https://github.com/JasperHv/FoodLog/issues/17)) ([4afc519](https://github.com/JasperHv/FoodLog/commit/4afc519d6d0afec28bafeb52e96808856648b2a81d0d506b4e6ae3b89b33168b))
* release dry run ended silently without presetConfig ([#30](https://github.com/JasperHv/FoodLog/issues/30)) ([887c646](https://github.com/JasperHv/FoodLog/commit/887c646600425c670ef3af603405aa14d0ff3eb1d853e5e007ce0c318949ec0b))
* **supabase:** Correct import path for Database type in client.ts ([2168eec](https://github.com/JasperHv/FoodLog/commit/2168eec905da2d4b3455d5a07b3a1324cacedc21f2324d74b59fec77ec508e2d))


### ♻️ Refactoring

* **food:** split lib/food into per-topic subfolders ([#18](https://github.com/JasperHv/FoodLog/issues/18)) ([44d8f87](https://github.com/JasperHv/FoodLog/commit/44d8f87abe5b3f1be53e1444c2b6c74192c6486cc196cbb6c4b9c0ab7f6391c0))


### 🔧 Chores

* add eslint and eslint-config-expo to devDependencies ([5ac5446](https://github.com/JasperHv/FoodLog/commit/5ac54463c49181fca7e393e9183cf0fd1e13ecf0515d2255dfe1a98ca0e90dec))
* **deps:** bump actions/setup-node from 4 to 7 ([#4](https://github.com/JasperHv/FoodLog/issues/4)) ([cd1a469](https://github.com/JasperHv/FoodLog/commit/cd1a46943bcda5b03e06a216afe931e3f4f5dcf03d414f67c238ba4866e64135))
* **supabase:** Add generate:types script ([4e73532](https://github.com/JasperHv/FoodLog/commit/4e73532feac353ca8d08d04dd3672d8cb586c270025baa55b57da6cfced9189a))


### 📚 Documentation

* PLAN.md becomes design and decisions, add ROADMAP.md ([6f8b692](https://github.com/JasperHv/FoodLog/commit/6f8b6922115f4c3886d2bc15c49544b3bfe8d6fc83ffd1fbb1ed7c42835a5b1b))


### 👷 CI/CD

* add pull-request workflow, CodeRabbit config and main ruleset ([1c762b1](https://github.com/JasperHv/FoodLog/commit/1c762b1df385cb21a800624c42119abe17ac69e526e2897ccb5dba222b7f9f33))
* add security scans (dependency, SAST, secrets) and Dependabot ([33e2b1b](https://github.com/JasperHv/FoodLog/commit/33e2b1b0b929ec8ba7771970962bc59dc49390101022b854d2807f05dc366fa4))
* CodeRabbit reviews once, no longer a required check ([f328426](https://github.com/JasperHv/FoodLog/commit/f328426fbfdeea1e0c9d16ffa9dd687089f4055c867cb1381fe51bfdfbd69e36))
* release workflow with semantic-release, publishing to Expo Update ([#29](https://github.com/JasperHv/FoodLog/issues/29)) ([00f84c5](https://github.com/JasperHv/FoodLog/commit/00f84c5997252a7572984469a8137718c9c95aac7ea677593876ad559d7a3833))
* require security scans in main ruleset ([3a51fae](https://github.com/JasperHv/FoodLog/commit/3a51fae4ba0b348f60074e82a4ff5c098cb2bbfeb67d33568c453e8638c9d1ba))
* restrict Dependabot to monthly grouped updates, extend ignore list ([801c0d3](https://github.com/JasperHv/FoodLog/commit/801c0d3ac2d3f31dc1bc4aa6f21c280eba603da395c8c6da6a4593f9895bad99))
* use actions/checkout v7 (SHA-256 repo support) ([e21e8f3](https://github.com/JasperHv/FoodLog/commit/e21e8f35f063d86235ca9d40f1c6f03c57d1e4ee9411d3b02768c2204780216c))
