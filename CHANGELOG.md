## [1.8.2](https://github.com/algeriantechmakers/badir-core-web/compare/1.8.1...1.8.2) (2026-12-07)


### Bug Fixes

* add sanitization, user guards, and tighten admin action tests ([668d6d3](https://github.com/algeriantechmakers/badir-core-web/commit/668d6d3b740d1d3e31d05e126325593bb2cade92))
* added size and type verificatin of uplaoded images with ui feedback ([dfb7231](https://github.com/algeriantechmakers/badir-core-web/commit/dfb7231c507241c2f69ef9eabb8d38901f7c3e52))
* optimized profile image fetch and updated marquees ([c371650](https://github.com/algeriantechmakers/badir-core-web/commit/c3716504ebf9dedf09e9255b6d112c53e26b2612))

## [1.8.1](https://github.com/algeriantechmakers/badir-core-web/compare/1.8.0...1.8.1) (2026-11-16)

### Bug Fixes

- contact us page hydration mismatch and 307 redirect to login ([aebca97](https://github.com/algeriantechmakers/badir-core-web/commit/aebca9719d4317d8fe564f86bee1e16d6bcb059c))

# [1.8.0](https://github.com/algeriantechmakers/badir-core-web/compare/1.7.2...1.8.0) (2026-11-06)

### Bug Fixes

- added logo croping and bg fallback for no bg logos + added missing env vars for rustfs ([901731f](https://github.com/algeriantechmakers/badir-core-web/commit/901731fb81fd536812dfb0bb7a4aed9aa7b2e937))
- added missing return buttonss ([bf88424](https://github.com/algeriantechmakers/badir-core-web/commit/bf8842417475914b8c9661b9bd480f01cf23448e))
- correct way of fetching initiative participation by user id + its unit tests ([2961a18](https://github.com/algeriantechmakers/badir-core-web/commit/2961a18d51f74e336ca41532ecbccc5485e3ce14))
- ideompotency while creating an initiative in case of failed image upload ([9f3efba](https://github.com/algeriantechmakers/badir-core-web/commit/9f3efbadc077307fc83bc1fe50b0f95ab0c8be12))

### Features

- added newsletter for not registered guest users ([bc1f564](https://github.com/algeriantechmakers/badir-core-web/commit/bc1f564dd724bc397d124ae410c3b2bcfb9b782b))
- added the missed email verification afetr signup ([78e25b2](https://github.com/algeriantechmakers/badir-core-web/commit/78e25b2127f5e9432207b462b7eaa06bb3cee4cc))
- allowed org owner to change some data during pending period ([b850ec6](https://github.com/algeriantechmakers/badir-core-web/commit/b850ec695f2ea7d54335595d570cd882e34dde64))

## [1.7.2](https://github.com/algeriantechmakers/badir-core-web/compare/1.7.1...1.7.2) (2026-11-02)

### Bug Fixes

- add sanitization, user guards, and tighten admin action tests ([f29b029](https://github.com/algeriantechmakers/badir-core-web/commit/f29b029c0f1727363a05c5456566b6ae78af4a24))
- docker migrator image tags in pr pipeline ([07fe65c](https://github.com/algeriantechmakers/badir-core-web/commit/07fe65cad68938844f5bdd4af0bf9cb31704cfee))

## [1.7.1](https://github.com/algeriantechmakers/badir-core-web/compare/1.7.0...1.7.1) (2026-10-26)

### Bug Fixes

- docker migrator image tags in release pipeline ([58b37bf](https://github.com/algeriantechmakers/badir-core-web/commit/58b37bfa3816015172ce480d0e8ed9807437f227))

# [1.7.0](https://github.com/algeriantechmakers/badir-core-web/compare/1.6.0...1.7.0) (2026-10-26)

### Features

- add pgadmin and restore rustfs config ([965f9b6](https://github.com/algeriantechmakers/badir-core-web/commit/965f9b69a38764bdede5b1e011d986a2563117c0))

# [1.6.0](https://github.com/algeriantechmakers/badir-core-web/compare/1.5.0...1.6.0) (2026-10-18)

### Bug Fixes

- arabic org labels, script env fix, minio publisher ([d099d0d](https://github.com/algeriantechmakers/badir-core-web/commit/d099d0d412f7d3b89d128ee64d0ae07baa5c6aa3))
- some ui and reflections ([eef5ae0](https://github.com/algeriantechmakers/badir-core-web/commit/eef5ae0b918487202a2321083396ba37b79d088c))

### Features

- added reports system for users, organizations and posts ([8e18583](https://github.com/algeriantechmakers/badir-core-web/commit/8e18583824fd0c7db494fa52ab19353ea6295685))
- freeze/unfreeze and remove administrative actions in admin panels ([f54cb6b](https://github.com/algeriantechmakers/badir-core-web/commit/f54cb6b794cba26bbc479fb50e79d839ae8d5967))
- freeze/unfreeze and remove user accounts management actions ([7978488](https://github.com/algeriantechmakers/badir-core-web/commit/7978488d5c12b52b7961dd87fe9323286b7ffdb7))
- restore user and organization features with tailored error messages for server failures ([1ad1260](https://github.com/algeriantechmakers/badir-core-web/commit/1ad1260bc0ac13b8dd6edf6810b04a4542608bc3))

# [1.5.0](https://github.com/algeriantechmakers/badir-core-web/compare/1.4.0...1.5.0) (2026-10-09)

### Features

- switch local storage manager from minio to rustfs ([3a34528](https://github.com/algeriantechmakers/badir-core-web/commit/3a345287b69148acaa451e6eba93d6fceb22b692))

# [1.4.0](https://github.com/algeriantechmakers/badir-core-web/compare/1.3.0...1.4.0) (2026-10-01)

### Bug Fixes

- add organization.is_verified column ([08f1fd7](https://github.com/algeriantechmakers/badir-core-web/commit/08f1fd7733f53a03e4fab42d62ffec2a35f2546a))
- allow the local storage fetching ([9bb0c63](https://github.com/algeriantechmakers/badir-core-web/commit/9bb0c636405ab7046e22078e33d2fda82652677e))
- always show clear filters button on initiatives list ([253f497](https://github.com/algeriantechmakers/badir-core-web/commit/253f4976374aff4287705aba8081ac648dcc1cdd))
- change postgres volume path ([495a457](https://github.com/algeriantechmakers/badir-core-web/commit/495a457c7b6b1d185c652378781ca2b0c0206027))
- clear button icon, placement and disabled state ([882ec63](https://github.com/algeriantechmakers/badir-core-web/commit/882ec6317a79c9d537f5ed6a81adf8d91e54d98b))
- **docker:** stub env vars in builder so next build can collect routes ([d627fd3](https://github.com/algeriantechmakers/badir-core-web/commit/d627fd3690575322bceda3b941ab799b446cb2e8))
- fixed sanitization vunerabilties during initiative creation; fix: fixed easy bruteforce ([041723c](https://github.com/algeriantechmakers/badir-core-web/commit/041723c6685a40519dc04e7face3f103c4e86e0c))
- included self initiatives in joined list ([bb31fd1](https://github.com/algeriantechmakers/badir-core-web/commit/bb31fd16f148a22838da4daa19fe31ddd5c6bf63))
- make it possible to execute npx prisma db seed ([cf8db4e](https://github.com/algeriantechmakers/badir-core-web/commit/cf8db4eca7a70f6deddfdfbd213dbfeb5f4d23b8))
- protect joined initiatives route in auth proxy ([b47497a](https://github.com/algeriantechmakers/badir-core-web/commit/b47497abc4686d00bb092251609aaa9291e81a48))
- **proxy:** allow /api/health and /api/cron through the auth gate ([8ac203a](https://github.com/algeriantechmakers/badir-core-web/commit/8ac203af0c183be257001eca3b87199d120cdf33))
- refatcored PostEditor component and fixed XSS vuln associated with it ([9bb53aa](https://github.com/algeriantechmakers/badir-core-web/commit/9bb53aa3e02a1ceee1be27cbc6f8d95b97656512))
- rename and reposition joined initiatives back button ([a97f688](https://github.com/algeriantechmakers/badir-core-web/commit/a97f68805ffca33cd177a4891113518458b4064c))
- render joined page filters on a single line ([3e0871f](https://github.com/algeriantechmakers/badir-core-web/commit/3e0871f96136e462047a79f71cee7ffb3625e4d3))
- type-checked where clause in joined participations service ([472fb37](https://github.com/algeriantechmakers/badir-core-web/commit/472fb370b93d09532bcb7dac2bbd85f4b05dd11b))
- **types:** resolve two pre-existing type errors ([546877a](https://github.com/algeriantechmakers/badir-core-web/commit/546877abaf0aece9c1ded86e521ef0ed4a7509bf))

### Features

- add clear filters button to initiatives list ([e6bf496](https://github.com/algeriantechmakers/badir-core-web/commit/e6bf49621d011e5438ccac949eef69b02b1ccfee))
- add Dockerfile and docker-compose for portable deployment ([cc41c82](https://github.com/algeriantechmakers/badir-core-web/commit/cc41c821d7f5d664b394171e1a80d4afdf41422c))
- add full filter set to joined initiatives page ([283fc2f](https://github.com/algeriantechmakers/badir-core-web/commit/283fc2f8f52d090be9ee25961234c7b83ce2c684))
- add joined initiatives link to profile dropdown ([7a4881a](https://github.com/algeriantechmakers/badir-core-web/commit/7a4881ab5f1a13372c0e2c708002f8871cb3cfc4))
- add joined initiatives page ([9ea63c1](https://github.com/algeriantechmakers/badir-core-web/commit/9ea63c16b6bd74d839a08e53e73505e6e75c48a4))
- add joined participations service and API route ([8da62a5](https://github.com/algeriantechmakers/badir-core-web/commit/8da62a531cfce37ffc1df4be7d9be657b5cc68d7))
- add participation status filter options ([0b178a2](https://github.com/algeriantechmakers/badir-core-web/commit/0b178a2a1a07f12887734afb6ad0aa17399dd3c9))
- publish sibling -migrator image for the dedicated compose migrate service ([f3f5ac2](https://github.com/algeriantechmakers/badir-core-web/commit/f3f5ac20c3b8e57fed66b1a6aa70feee1ae5944c))
- **rate-limit:** replace Upstash with the stack's own Redis ([ca834ae](https://github.com/algeriantechmakers/badir-core-web/commit/ca834aea20cceac93ed4977b1a4c4c9e61ea8e76))
- switch email provider from Resend to AWS SMTP ([3788de4](https://github.com/algeriantechmakers/badir-core-web/commit/3788de42212e0df8973edf8a608cf58fa307549b))
- switch email provider from Resend to AWS SMTP ([3b15af0](https://github.com/algeriantechmakers/badir-core-web/commit/3b15af0f11ec693b4f8b220a0ce69bbc80d6dce5))
- update Quick Start section in README.md file ([ede66d8](https://github.com/algeriantechmakers/badir-core-web/commit/ede66d8e0615ab7d1a85952a438d4d82e9ac3201))
