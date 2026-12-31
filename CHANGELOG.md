## [8.2.0](https://github.com/todoist/todoist-cli/compare/v8.1.2...v8.2.0) (2026-12-31)

### Features

* **settings:** show the user's language ([#761](https://github.com/todoist/todoist-cli/issues/761)) ([2b55dc9](https://github.com/todoist/todoist-cli/commit/2b55dc96ced2260b903ae38060b70e505a91a793))

## [8.1.2](https://github.com/todoist/todoist-cli/compare/v8.1.1...v8.1.2) (2026-12-28)

### Bug Fixes

* **deps:** update dependency marked to v18.4.4 ([#788](https://github.com/todoist/todoist-cli/issues/788)) ([ce35b0a](https://github.com/todoist/todoist-cli/commit/ce35b0acbdc8bc37df460c058987e5d4b7bf9114))

## [8.1.1](https://github.com/todoist/todoist-cli/compare/v8.1.0...v8.1.1) (2026-12-25)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v25.3.0 ([#787](https://github.com/todoist/todoist-cli/issues/787)) ([5441924](https://github.com/todoist/todoist-cli/commit/5441924cf0d9ff9c74fe14da6a784dc5cde5bfe7))

## [8.1.0](https://github.com/todoist/todoist-cli/compare/v8.0.4...v8.1.0) (2026-12-23)

### Features

* **project:** save team project templates to the workspace and share them by default ([#762](https://github.com/todoist/todoist-cli/issues/762)) ([9e42669](https://github.com/todoist/todoist-cli/commit/9e4266913c3a45f7ac831a7c91acc15685d8fc31))

## [8.0.4](https://github.com/todoist/todoist-cli/compare/v8.0.3...v8.0.4) (2026-12-23)

### Bug Fixes

* **deps:** update dependency @napi-rs/keyring to v2.1.3 ([#781](https://github.com/todoist/todoist-cli/issues/781)) ([43d7004](https://github.com/todoist/todoist-cli/commit/43d7004ef5993b92eca1239707c542d8fd67b0af))

## [8.0.3](https://github.com/todoist/todoist-cli/compare/v8.0.2...v8.0.3) (2026-12-21)

### Bug Fixes

* **deps:** update dependency marked to v18.4.2 ([#782](https://github.com/todoist/todoist-cli/issues/782)) ([e49bc03](https://github.com/todoist/todoist-cli/commit/e49bc036c8ca658b1d6d2430bc1ef1e728e6b07d))

## [8.0.2](https://github.com/todoist/todoist-cli/compare/v8.0.1...v8.0.2) (2026-12-19)

### Bug Fixes

* reject a non-whole number in every number flag ([#779](https://github.com/todoist/todoist-cli/issues/779)) ([ecc0297](https://github.com/todoist/todoist-cli/commit/ecc0297472867ffa795b3b64d56a35b7852cc8f7))

## [8.0.1](https://github.com/todoist/todoist-cli/compare/v8.0.0...v8.0.1) (2026-12-19)

### Bug Fixes

* reject a goal or auto reminder that is not a whole number ([#778](https://github.com/todoist/todoist-cli/issues/778)) ([b45967f](https://github.com/todoist/todoist-cli/commit/b45967f3f546c93d601ed082187004a0c4862683))

## [8.0.0](https://github.com/todoist/todoist-cli/compare/v7.10.4...v8.0.0) (2026-12-19)

### ⚠ BREAKING CHANGES

* **project:** explain plan refusals from project insights (#767)
* **task:** search comma-separated --filter lists and explain refused queries (#765)

### Features

* **completed:** take date-times and search the recent part of long ranges ([#773](https://github.com/todoist/todoist-cli/issues/773)) ([10fe02f](https://github.com/todoist/todoist-cli/commit/10fe02ff4320936084ac7a7f2977ee08706959ab)), closes [todoist/todoist-mcp#883](https://github.com/todoist/todoist-mcp/issues/883) [#772](https://github.com/todoist/todoist-cli/issues/772) [todoist/todoist-mcp#883](https://github.com/todoist/todoist-mcp/issues/883)
* say which kind of object an ID names, and let td view take a bare ID ([#771](https://github.com/todoist/todoist-cli/issues/771)) ([1b608cd](https://github.com/todoist/todoist-cli/commit/1b608cdfe4d1500b5a10942a59f06969f41d0412)), closes [todoist/todoist-mcp#879](https://github.com/todoist/todoist-mcp/issues/879) [#881](https://github.com/todoist/todoist-cli/issues/881) [#884](https://github.com/todoist/todoist-cli/issues/884) [todoist/todoist-mcp#879](https://github.com/todoist/todoist-mcp/issues/879) [todoist/todoist-mcp#881](https://github.com/todoist/todoist-mcp/issues/881) [todoist/todoist-mcp#884](https://github.com/todoist/todoist-mcp/issues/884) [todoist/todoist-mcp#885](https://github.com/todoist/todoist-mcp/issues/885)
* **task:** narrow task list filters to a project, section or parent ([#764](https://github.com/todoist/todoist-cli/issues/764)) ([a59dfcf](https://github.com/todoist/todoist-cli/commit/a59dfcf847703f02f35e72112e488f9760cdf44d)), closes [todoist/todoist-mcp#893](https://github.com/todoist/todoist-mcp/issues/893) [todoist/todoist-sdk-typescript#837](https://github.com/todoist/todoist-sdk-typescript/issues/837)

### Bug Fixes

* **activity:** list the activity a plan keeps when --since goes further back ([#776](https://github.com/todoist/todoist-cli/issues/776)) ([e2e2c50](https://github.com/todoist/todoist-cli/commit/e2e2c50bbbb372518d9a37420d3752c6878637f4)), closes [todoist/todoist-mcp#878](https://github.com/todoist/todoist-mcp/issues/878)
* **completed:** search all of a day given as both --since and --until ([#775](https://github.com/todoist/todoist-cli/issues/775)) ([286a88b](https://github.com/todoist/todoist-cli/commit/286a88b9c841b45f911fd3d4ac38901a00f6830e)), closes [todoist/todoist-mcp#887](https://github.com/todoist/todoist-mcp/issues/887)
* **project:** explain plan refusals from project insights ([#767](https://github.com/todoist/todoist-cli/issues/767)) ([3d937ed](https://github.com/todoist/todoist-cli/commit/3d937edc2204decf32424cde81ce9e7400a5d0a0)), closes [todoist/todoist-mcp#880](https://github.com/todoist/todoist-mcp/issues/880) [todoist/todoist-mcp#880](https://github.com/todoist/todoist-mcp/issues/880)
* **project:** point personal projects at progress when health is asked ([#768](https://github.com/todoist/todoist-cli/issues/768)) ([01c8584](https://github.com/todoist/todoist-cli/commit/01c8584eff46f9412af1f706f723da41869eeb8a)), closes [#767](https://github.com/todoist/todoist-cli/issues/767) [todoist/todoist-mcp#891](https://github.com/todoist/todoist-mcp/issues/891) [#767](https://github.com/todoist/todoist-cli/issues/767) [todoist/todoist-mcp#891](https://github.com/todoist/todoist-mcp/issues/891)
* read a date padded to the start or end of its day as that day ([#772](https://github.com/todoist/todoist-cli/issues/772)) ([2a084ee](https://github.com/todoist/todoist-cli/commit/2a084eed788636362f335853ef79aa8a338bbc7b)), closes [todoist/todoist-mcp#877](https://github.com/todoist/todoist-mcp/issues/877) [todoist/todoist-mcp#877](https://github.com/todoist/todoist-mcp/issues/877)
* say how long a Todoist rate limit lasts ([#770](https://github.com/todoist/todoist-cli/issues/770)) ([54b7f8a](https://github.com/todoist/todoist-cli/commit/54b7f8a29441a58d872d890c2f5c92b0d02dc863)), closes [todoist/todoist-mcp#882](https://github.com/todoist/todoist-mcp/issues/882)
* **task:** say an Inbox task can't be assigned, rather than to share it ([#777](https://github.com/todoist/todoist-cli/issues/777)) ([50cb00e](https://github.com/todoist/todoist-cli/commit/50cb00e4ce14b8053c19cc730762d821f732754e)), closes [todoist/todoist-mcp#892](https://github.com/todoist/todoist-mcp/issues/892) [todoist/todoist-mcp#892](https://github.com/todoist/todoist-mcp/issues/892)
* **task:** search comma-separated --filter lists and explain refused queries ([#765](https://github.com/todoist/todoist-cli/issues/765)) ([1ec395e](https://github.com/todoist/todoist-cli/commit/1ec395ea9788923311e7802b04a44e0532133234)), closes [todoist/todoist-mcp#886](https://github.com/todoist/todoist-mcp/issues/886)

## [7.10.4](https://github.com/todoist/todoist-cli/compare/v7.10.3...v7.10.4) (2026-12-19)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v25.1.1 ([#763](https://github.com/todoist/todoist-cli/issues/763)) ([7e595a9](https://github.com/todoist/todoist-cli/commit/7e595a92d17da6cd8a623c8dde37f29a26e525d2))

## [7.10.3](https://github.com/todoist/todoist-cli/compare/v7.10.2...v7.10.3) (2026-12-15)

### Bug Fixes

* **label:** drain all pages when resolving label refs ([#756](https://github.com/todoist/todoist-cli/issues/756)) ([cdeea83](https://github.com/todoist/todoist-cli/commit/cdeea830ec713bf1047fb860683ca8da2656c688))

## [7.10.2](https://github.com/todoist/todoist-cli/compare/v7.10.1...v7.10.2) (2026-12-15)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v25 ([#757](https://github.com/todoist/todoist-cli/issues/757)) ([e132ea5](https://github.com/todoist/todoist-cli/commit/e132ea53075a62c61430a4dd79fadbd7bd23af4e))
* **deps:** update dependency marked to v18.4.1 ([#755](https://github.com/todoist/todoist-cli/issues/755)) ([cf1f8e6](https://github.com/todoist/todoist-cli/commit/cf1f8e6b5454ee9afbb936c299c433bb58ffbff6))

## [7.10.1](https://github.com/todoist/todoist-cli/compare/v7.10.0...v7.10.1) (2026-12-11)

### Bug Fixes

* reject a --limit that is not a positive whole number ([#752](https://github.com/todoist/todoist-cli/issues/752)) ([d4723d8](https://github.com/todoist/todoist-cli/commit/d4723d86dbeabf35c6d20c1c5630ca44cb8375ca))

## [7.10.0](https://github.com/todoist/todoist-cli/compare/v7.9.7...v7.10.0) (2026-12-09)

### Features

* **project:** add td project create --from-csv and --from-template ([#696](https://github.com/todoist/todoist-cli/issues/696)) ([78e6db4](https://github.com/todoist/todoist-cli/commit/78e6db483026414f59711ceea0b26c1d3eadb85e)), closes [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368)
* **project:** add td project export ([#694](https://github.com/todoist/todoist-cli/issues/694)) ([af423d6](https://github.com/todoist/todoist-cli/commit/af423d69a1d245d35e1d4f98b8875b9aa31fe984)), closes [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368)
* **project:** add td project import --from-csv and --from-template ([#695](https://github.com/todoist/todoist-cli/issues/695)) ([880de21](https://github.com/todoist/todoist-cli/commit/880de21ee35b16a873afcd5d0e7f64a96119dd1e)), closes [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368)
* **project:** add td project save-as-template ([#697](https://github.com/todoist/todoist-cli/issues/697)) ([8f7ca02](https://github.com/todoist/todoist-cli/commit/8f7ca023c9107ceaee5ed95c1d41ad8c90856980)), closes [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368)
* **template:** add td template create --from-csv ([#698](https://github.com/todoist/todoist-cli/issues/698)) ([c296f8d](https://github.com/todoist/todoist-cli/commit/c296f8daf356ef687bb557d3b596c0b781a0c1af)), closes [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368)
* **template:** add td template delete ([#747](https://github.com/todoist/todoist-cli/issues/747)) ([cfec0e1](https://github.com/todoist/todoist-cli/commit/cfec0e173c8c189f907b86daf35e99c8bfd7fe08)), closes [#729](https://github.com/todoist/todoist-cli/issues/729) [#717](https://github.com/todoist/todoist-cli/issues/717) [todoist/todoist-sdk-typescript#774](https://github.com/todoist/todoist-sdk-typescript/issues/774) [Doist/Todoist#31805](https://github.com/Doist/Todoist/issues/31805) [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368) [todoist/todoist-sdk-typescript#774](https://github.com/todoist/todoist-sdk-typescript/issues/774) [Doist/Todoist#31805](https://github.com/Doist/Todoist/issues/31805)
* **template:** add td template list, view and update ([#699](https://github.com/todoist/todoist-cli/issues/699)) ([e5cea03](https://github.com/todoist/todoist-cli/commit/e5cea03601e6ccbe952f9b036344c04cd7fb2908)), closes [#697](https://github.com/todoist/todoist-cli/issues/697) [#698](https://github.com/todoist/todoist-cli/issues/698) [#654](https://github.com/todoist/todoist-cli/issues/654) [todoist/specs#368](https://github.com/todoist/specs/issues/368)

### Bug Fixes

* **template:** give td template delete --json, and reject an empty --from-csv ([#750](https://github.com/todoist/todoist-cli/issues/750)) ([6619008](https://github.com/todoist/todoist-cli/commit/661900839bbd589a6bad624d35844290f01c78ba)), closes [#749](https://github.com/todoist/todoist-cli/issues/749) [#729](https://github.com/todoist/todoist-cli/issues/729) [#654](https://github.com/todoist/todoist-cli/issues/654) [#749](https://github.com/todoist/todoist-cli/issues/749)

## [7.9.7](https://github.com/todoist/todoist-cli/compare/v7.9.6...v7.9.7) (2026-12-09)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24.3.0 ([#746](https://github.com/todoist/todoist-cli/issues/746)) ([690719d](https://github.com/todoist/todoist-cli/commit/690719daf675bf58097cbc8fbe3ce2fc757217aa))

## [7.9.6](https://github.com/todoist/todoist-cli/compare/v7.9.5...v7.9.6) (2026-12-08)

### Bug Fixes

* **deps:** update dependency marked to v18.4.0 ([#745](https://github.com/todoist/todoist-cli/issues/745)) ([9ea690c](https://github.com/todoist/todoist-cli/commit/9ea690c3acccffb7a60edc3f6afa329549b87395))

## [7.9.5](https://github.com/todoist/todoist-cli/compare/v7.9.4...v7.9.5) (2026-12-06)

### Bug Fixes

* match a person's name whatever its accents ([#743](https://github.com/todoist/todoist-cli/issues/743)) ([141bb4f](https://github.com/todoist/todoist-cli/commit/141bb4ff93ee6dfda26b8e22a076bc262e7d6cbe))

## [7.9.4](https://github.com/todoist/todoist-cli/compare/v7.9.3...v7.9.4) (2026-12-06)

### Bug Fixes

* don't guess between two people with the same full name ([#741](https://github.com/todoist/todoist-cli/issues/741)) ([219c587](https://github.com/todoist/todoist-cli/commit/219c5873f9a89618dca3bcbdace6a430705e5b90))

## [7.9.3](https://github.com/todoist/todoist-cli/compare/v7.9.2...v7.9.3) (2026-12-05)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24.2.2 ([#740](https://github.com/todoist/todoist-cli/issues/740)) ([fab9b3b](https://github.com/todoist/todoist-cli/commit/fab9b3b9082af5d6b45194854ed689d771262ace))

## [7.9.2](https://github.com/todoist/todoist-cli/compare/v7.9.1...v7.9.2) (2026-12-03)

### Bug Fixes

* escape names put into Todoist filter queries ([#731](https://github.com/todoist/todoist-cli/issues/731)) ([c3b4cdb](https://github.com/todoist/todoist-cli/commit/c3b4cdb627a4c146f72a09c9d2c8fd8d8f173ed9))
* **hc:** only open http(s) Help Center URLs in td hc view --browser ([#736](https://github.com/todoist/todoist-cli/issues/736)) ([aa0c5d0](https://github.com/todoist/todoist-cli/commit/aa0c5d06038596568eaac982ad92bd724202f313))

## [7.9.1](https://github.com/todoist/todoist-cli/compare/v7.9.0...v7.9.1) (2026-12-03)

### Bug Fixes

* **deps:** use cli-core's confirmation helpers and printDryRun ([#734](https://github.com/todoist/todoist-cli/issues/734)) ([9193706](https://github.com/todoist/todoist-cli/commit/9193706ee69afd0a45f23e178c81eb316c0abd1a))

## [7.9.0](https://github.com/todoist/todoist-cli/compare/v7.8.2...v7.9.0) (2026-12-03)

### Features

* **apps:** add td apps reset-verification-token ([#732](https://github.com/todoist/todoist-cli/issues/732)) ([44f57bb](https://github.com/todoist/todoist-cli/commit/44f57bbefca4bb4fbe5f7640eadcfcbc65afb0e4))

## [7.8.2](https://github.com/todoist/todoist-cli/compare/v7.8.1...v7.8.2) (2026-12-03)

### Bug Fixes

* **task:** date recurring due times fixed in UTC by the account's day ([#715](https://github.com/todoist/todoist-cli/issues/715)) ([b29ee66](https://github.com/todoist/todoist-cli/commit/b29ee66d7979c4d8a78d670ba48e1fe67cf1c5ee)), closes [#705](https://github.com/todoist/todoist-cli/issues/705)

## [7.8.1](https://github.com/todoist/todoist-cli/compare/v7.8.0...v7.8.1) (2026-12-02)

### Bug Fixes

* **filter:** keep the saved sort in td filter view under a read-only login ([#730](https://github.com/todoist/todoist-cli/issues/730)) ([c535ee2](https://github.com/todoist/todoist-cli/commit/c535ee2015eb94fae0cc95494abd657243cf815b))

## [7.8.0](https://github.com/todoist/todoist-cli/compare/v7.7.5...v7.8.0) (2026-12-02)

### Features

* **auth:** request the read-only app console scope for read-only logins ([#728](https://github.com/todoist/todoist-cli/issues/728)) ([08fe3a1](https://github.com/todoist/todoist-cli/commit/08fe3a1c952829cfeb3d1550265d452e7ee02613))

## [7.7.5](https://github.com/todoist/todoist-cli/compare/v7.7.4...v7.7.5) (2026-12-02)

### Bug Fixes

* **apps:** let td apps view run under a read-only login ([#727](https://github.com/todoist/todoist-cli/issues/727)) ([cb8fa00](https://github.com/todoist/todoist-cli/commit/cb8fa003c91d4586c6e3322a036396c16b749711))

## [7.7.4](https://github.com/todoist/todoist-cli/compare/v7.7.3...v7.7.4) (2026-12-02)

### Bug Fixes

* show created and updated times on the account's clock ([#726](https://github.com/todoist/todoist-cli/issues/726)) ([227854d](https://github.com/todoist/todoist-cli/commit/227854dbe2d4e15c79419424e311ed4b8b1ebb1e))

## [7.7.3](https://github.com/todoist/todoist-cli/compare/v7.7.2...v7.7.3) (2026-12-01)

### Bug Fixes

* **notification:** date notifications by the account's clock ([#721](https://github.com/todoist/todoist-cli/issues/721)) ([3049913](https://github.com/todoist/todoist-cli/commit/3049913c9044ea72e116ce6a8960372a1b471f99))

## [7.7.2](https://github.com/todoist/todoist-cli/compare/v7.7.1...v7.7.2) (2026-12-01)

### Bug Fixes

* **activity:** show event times on the account's clock ([#720](https://github.com/todoist/todoist-cli/issues/720)) ([b7520ef](https://github.com/todoist/todoist-cli/commit/b7520efe890e9e3f8573f6c385dffd6339d6699b))

## [7.7.1](https://github.com/todoist/todoist-cli/compare/v7.7.0...v7.7.1) (2026-12-01)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24.2.1 ([#719](https://github.com/todoist/todoist-cli/issues/719)) ([a8cd263](https://github.com/todoist/todoist-cli/commit/a8cd263bfb05923d2878672d5fb06e58081cdc04))

## [7.7.0](https://github.com/todoist/todoist-cli/compare/v7.6.3...v7.7.0) (2026-11-30)

### Features

* **section:** list archived sections and archive or unarchive by name ([#718](https://github.com/todoist/todoist-cli/issues/718)) ([6a9fa21](https://github.com/todoist/todoist-cli/commit/6a9fa2151ac1e057bf7ccba442cd1f96bf34bd44))

## [7.6.3](https://github.com/todoist/todoist-cli/compare/v7.6.2...v7.6.3) (2026-11-30)

### Bug Fixes

* **deps:** update dependency marked to v18.3.0 ([#713](https://github.com/todoist/todoist-cli/issues/713)) ([212c65a](https://github.com/todoist/todoist-cli/commit/212c65a5d04804b93d03f07ae1197b8e26709f98))

## [7.6.2](https://github.com/todoist/todoist-cli/compare/v7.6.1...v7.6.2) (2026-11-30)

### Bug Fixes

* **reminder:** show reminder times fixed in UTC on the local clock ([#712](https://github.com/todoist/todoist-cli/issues/712)) ([6a2ed60](https://github.com/todoist/todoist-cli/commit/6a2ed60025c803ca1e4f04747a161f19c554b6c8))

## [7.6.1](https://github.com/todoist/todoist-cli/compare/v7.6.0...v7.6.1) (2026-11-30)

### Bug Fixes

* **task:** keep a task's time when td task reschedule moves its day ([#709](https://github.com/todoist/todoist-cli/issues/709)) ([a8eb8f6](https://github.com/todoist/todoist-cli/commit/a8eb8f6050860a84f40a0f2045f1a2b1f95415fd)), closes [todoist/todoist-mcp#777](https://github.com/todoist/todoist-mcp/issues/777)

## [7.6.0](https://github.com/todoist/todoist-cli/compare/v7.5.6...v7.6.0) (2026-11-27)

### Features

* sort td today and td upcoming the way the Todoist apps do ([#706](https://github.com/todoist/todoist-cli/issues/706)) ([e881bf3](https://github.com/todoist/todoist-cli/commit/e881bf3695a0f5cc2a95a70b11b75fa6ce6db53c)), closes [#693](https://github.com/todoist/todoist-cli/issues/693) [#693](https://github.com/todoist/todoist-cli/issues/693) [#693](https://github.com/todoist/todoist-cli/issues/693)

### Bug Fixes

* **activity:** read --since and --until as whole days in the account's time zone ([#707](https://github.com/todoist/todoist-cli/issues/707)) ([a7eba96](https://github.com/todoist/todoist-cli/commit/a7eba96b20b7f39dd03151ab48b976f5055d81a0)), closes [#687](https://github.com/todoist/todoist-cli/issues/687)
* **comment:** show when a comment was posted in the account's time zone ([#703](https://github.com/todoist/todoist-cli/issues/703)) ([5803ddc](https://github.com/todoist/todoist-cli/commit/5803ddc624391c8e536dccec96a19156558a8e53)), closes [#692](https://github.com/todoist/todoist-cli/issues/692)
* **filter:** sort fixed-offset accounts in their own time zone ([#702](https://github.com/todoist/todoist-cli/issues/702)) ([aaac352](https://github.com/todoist/todoist-cli/commit/aaac352b273f26eccd9969a4e670f923845b72f1))
* use the account's day for today, upcoming and completed ([#705](https://github.com/todoist/todoist-cli/issues/705)) ([34d2707](https://github.com/todoist/todoist-cli/commit/34d2707356db1587585af242fe0f3bdeffd2da0c))

## [7.5.6](https://github.com/todoist/todoist-cli/compare/v7.5.5...v7.5.6) (2026-11-27)

### Bug Fixes

* **upcoming:** group tasks with a time under their day's heading ([#693](https://github.com/todoist/todoist-cli/issues/693)) ([652c373](https://github.com/todoist/todoist-cli/commit/652c373453502c15781bd1a0434248b5f9b7cdc6))

## [7.5.5](https://github.com/todoist/todoist-cli/compare/v7.5.4...v7.5.5) (2026-11-26)

### Bug Fixes

* **comment:** date listed comments by the account's day ([#692](https://github.com/todoist/todoist-cli/issues/692)) ([2e6815b](https://github.com/todoist/todoist-cli/commit/2e6815b4a6d65feaea69bed10da2749c1003a103))

## [7.5.4](https://github.com/todoist/todoist-cli/compare/v7.5.3...v7.5.4) (2026-11-26)

### Bug Fixes

* **deps:** update @todoist/cli-core to 2.0.3 ([#690](https://github.com/todoist/todoist-cli/issues/690)) ([04db5fc](https://github.com/todoist/todoist-cli/commit/04db5fcaa3d9a95e9c53ffde9432bf64a6af2607)), closes [todoist/cli-core#190](https://github.com/todoist/cli-core/issues/190)

## [7.5.3](https://github.com/todoist/todoist-cli/compare/v7.5.2...v7.5.3) (2026-11-26)

### Bug Fixes

* **activity:** ask for the days typed in --since and --until ([#687](https://github.com/todoist/todoist-cli/issues/687)) ([7afda63](https://github.com/todoist/todoist-cli/commit/7afda631d772f7a301635993018e5ad73ff0b8aa))
* **stats:** count today's completions on the account's day ([#688](https://github.com/todoist/todoist-cli/issues/688)) ([60b8d2d](https://github.com/todoist/todoist-cli/commit/60b8d2da0035f6931dc72f07153dc70e3adf78c0))

## [7.5.2](https://github.com/todoist/todoist-cli/compare/v7.5.1...v7.5.2) (2026-11-26)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24.1.4 ([#689](https://github.com/todoist/todoist-cli/issues/689)) ([d907e92](https://github.com/todoist/todoist-cli/commit/d907e929ca0d91ee84fc34d8c117cd782438424b))

## [7.5.1](https://github.com/todoist/todoist-cli/compare/v7.5.0...v7.5.1) (2026-11-26)

### Bug Fixes

* **deps:** update dependency oauth4webapi to v3.8.9 ([#686](https://github.com/todoist/todoist-cli/issues/686)) ([dc0451c](https://github.com/todoist/todoist-cli/commit/dc0451c46eec2f8f405c89b91369d18ecf55e861))

## [7.5.0](https://github.com/todoist/todoist-cli/compare/v7.4.3...v7.5.0) (2026-11-25)

### Features

* **apps:** add td apps reset-secret to rotate an app's client secret ([#685](https://github.com/todoist/todoist-cli/issues/685)) ([98c7814](https://github.com/todoist/todoist-cli/commit/98c7814fd87b609ca322927c8fe3ebce5f48621d))

## [7.4.3](https://github.com/todoist/todoist-cli/compare/v7.4.2...v7.4.3) (2026-11-25)

### Bug Fixes

* **deps:** update @todoist/sdk to 24.1.3 ([#684](https://github.com/todoist/todoist-cli/issues/684)) ([49d6edf](https://github.com/todoist/todoist-cli/commit/49d6edfb5c6aa6e59d549d212679b9e035855896)), closes [todoist/todoist-sdk-typescript#788](https://github.com/todoist/todoist-sdk-typescript/issues/788) [todoist/todoist-sdk-typescript#789](https://github.com/todoist/todoist-sdk-typescript/issues/789) [todoist/todoist-sdk-typescript#790](https://github.com/todoist/todoist-sdk-typescript/issues/790) [#204](https://github.com/todoist/todoist-cli/issues/204)
* **deps:** update dependency @todoist/sdk to v24.1.3 ([#683](https://github.com/todoist/todoist-cli/issues/683)) ([0a4f92b](https://github.com/todoist/todoist-cli/commit/0a4f92bc02e51ff6152b4b5cbc605da56d3c5af5))

## [7.4.2](https://github.com/todoist/todoist-cli/compare/v7.4.1...v7.4.2) (2026-11-25)

### Bug Fixes

* **deps:** update dependency @todoist/cli-core to v2.0.2 ([#682](https://github.com/todoist/todoist-cli/issues/682)) ([7cede79](https://github.com/todoist/todoist-cli/commit/7cede79faf56a66614bcbc21da52783ee09746ea))

## [7.4.1](https://github.com/todoist/todoist-cli/compare/v7.4.0...v7.4.1) (2026-11-24)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24.1.1 ([#679](https://github.com/todoist/todoist-cli/issues/679)) ([2cef98c](https://github.com/todoist/todoist-cli/commit/2cef98c8c10262e3f8810f840f5dce68ce1df127))

## [7.4.0](https://github.com/todoist/todoist-cli/compare/v7.3.1...v7.4.0) (2026-11-23)

### Features

* **auth:** sign in with the Todoist CLI's client ID metadata document ([#678](https://github.com/todoist/todoist-cli/issues/678)) ([033d456](https://github.com/todoist/todoist-cli/commit/033d456f629749a33519ae1f53d4301f24e71d56))

## [7.3.1](https://github.com/todoist/todoist-cli/compare/v7.3.0...v7.3.1) (2026-11-23)

### Bug Fixes

* **deps:** update dependency @todoist/cli-core to v2.0.1 ([#675](https://github.com/todoist/todoist-cli/issues/675)) ([faf99bf](https://github.com/todoist/todoist-cli/commit/faf99bf4b67d9793c2e1389578928278b95b54ff))

## [7.3.0](https://github.com/todoist/todoist-cli/compare/v7.2.0...v7.3.0) (2026-11-23)

### Features

* **auth:** refresh expiring OAuth access tokens ([#677](https://github.com/todoist/todoist-cli/issues/677)) ([f21d545](https://github.com/todoist/todoist-cli/commit/f21d5453c7231d683185a45e858cc3a55954c84e))

## [7.2.0](https://github.com/todoist/todoist-cli/compare/v7.1.3...v7.2.0) (2026-11-23)

### Features

* **project:** set, change and reset project icons ([#670](https://github.com/todoist/todoist-cli/issues/670)) ([a344bba](https://github.com/todoist/todoist-cli/commit/a344bba07eb1ebbb38d3901011bf1f8b91c5834a))

## [7.1.3](https://github.com/todoist/todoist-cli/compare/v7.1.2...v7.1.3) (2026-11-23)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24.1.0 ([#668](https://github.com/todoist/todoist-cli/issues/668)) ([ef5b26e](https://github.com/todoist/todoist-cli/commit/ef5b26ea6a851c7d37df63cf398e1dbd360841e4))

## [7.1.2](https://github.com/todoist/todoist-cli/compare/v7.1.1...v7.1.2) (2026-11-23)

### Bug Fixes

* **deps:** update dependency marked to v18.2.1 ([#666](https://github.com/todoist/todoist-cli/issues/666)) ([feb44ff](https://github.com/todoist/todoist-cli/commit/feb44ffbd79ffea393129f42bd2e68f2005a4b21))

## [7.1.1](https://github.com/todoist/todoist-cli/compare/v7.1.0...v7.1.1) (2026-11-22)

### Bug Fixes

* **deps:** update dependency @todoist/sdk to v24 ([#665](https://github.com/todoist/todoist-cli/issues/665)) ([4e796a3](https://github.com/todoist/todoist-cli/commit/4e796a34a3c9d7111ae97e9d7448d08ea0bf094c))

## [7.1.0](https://github.com/todoist/todoist-cli/compare/v7.0.2...v7.1.0) (2026-11-20)

### Features

* **project:** read workspace projects the user hasn't joined ([#664](https://github.com/todoist/todoist-cli/issues/664)) ([9f03e5b](https://github.com/todoist/todoist-cli/commit/9f03e5bcf12a284e403f231eb13cd72bcf85ba90))

## [7.0.2](https://github.com/todoist/todoist-cli/compare/v7.0.1...v7.0.2) (2026-11-20)

### Bug Fixes

* **deps:** update dependency marked to v18.2.0 ([#661](https://github.com/todoist/todoist-cli/issues/661)) ([44b7813](https://github.com/todoist/todoist-cli/commit/44b7813be6970a1f3e9fc32a10d235b4a30ea152))

## [7.0.1](https://github.com/todoist/todoist-cli/compare/v7.0.0...v7.0.1) (2026-11-20)

### Bug Fixes

* **deps:** update dependency commander to v15.1.0 ([#660](https://github.com/todoist/todoist-cli/issues/660)) ([678a501](https://github.com/todoist/todoist-cli/commit/678a50169db754471c394a57d66d49afa029395d))

## [7.0.0](https://github.com/todoist/todoist-cli/compare/v6.2.0...v7.0.0) (2026-11-19)

### ⚠ BREAKING CHANGES

* remove td project health-context (#656)

### Bug Fixes

* remove td project health-context ([#656](https://github.com/todoist/todoist-cli/issues/656)) ([97fd95d](https://github.com/todoist/todoist-cli/commit/97fd95da121cbf47bdc28bbbf0ff51602982fa05)), closes [todoist/Todoist#28464](https://github.com/todoist/Todoist/issues/28464) [todoist/todoist-sdk-typescript#778](https://github.com/todoist/todoist-sdk-typescript/issues/778) [todoist/todoist-mcp#722](https://github.com/todoist/todoist-mcp/issues/722)

## [6.2.0](https://github.com/todoist/todoist-cli/compare/v6.1.0...v6.2.0) (2026-11-17)

### Features

* **status:** set and show a status that has only an emoji ([#655](https://github.com/todoist/todoist-cli/issues/655)) ([b6d5674](https://github.com/todoist/todoist-cli/commit/b6d5674b0b9c71584600ce44bbd7c5652e46b4ff))

## [6.1.0](https://github.com/todoist/todoist-cli/compare/v6.0.1...v6.1.0) (2026-11-12)

### Features

* **apps:** add td apps update --client-type ([#647](https://github.com/todoist/todoist-cli/issues/647)) ([4bd2e9a](https://github.com/todoist/todoist-cli/commit/4bd2e9a628a8305d12a47ec6680b3ae79c6b18be)), closes [todoist/todoist-sdk-typescript#765](https://github.com/todoist/todoist-sdk-typescript/issues/765)

## [6.0.1](https://github.com/todoist/todoist-cli/compare/v6.0.0...v6.0.1) (2026-11-11)

### Bug Fixes

* **deps:** move to @todoist/sdk ([#653](https://github.com/todoist/todoist-cli/issues/653)) ([397457b](https://github.com/todoist/todoist-cli/commit/397457b684a106ed059e0a91087f5da99346c338))

## [6.0.0](https://github.com/todoist/todoist-cli/compare/v5.12.4...v6.0.0) (2026-11-11)

### ⚠ BREAKING CHANGES

* publish as @todoist/cli (#652)

### Features

* publish as @todoist/cli ([#652](https://github.com/todoist/todoist-cli/issues/652)) ([8f18b8d](https://github.com/todoist/todoist-cli/commit/8f18b8d729dfd680a097f140e7f9cb7a07662714))

## [5.12.4](https://github.com/todoist/todoist-cli/compare/v5.12.3...v5.12.4) (2026-11-11)

### Bug Fixes

* **ci:** use the todoist GitHub org after the rename ([#651](https://github.com/todoist/todoist-cli/issues/651)) ([6380dbb](https://github.com/todoist/todoist-cli/commit/6380dbb0c12abc1c882d2af497496bb56bcecdd9))

## [5.12.3](https://github.com/Doist/todoist-cli/compare/v5.12.2...v5.12.3) (2026-11-11)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v1.10.0 ([#650](https://github.com/Doist/todoist-cli/issues/650)) ([625c351](https://github.com/Doist/todoist-cli/commit/625c3517ff7cc28a48068fc69bd257dc26bfdbfc))

## [5.12.2](https://github.com/Doist/todoist-cli/compare/v5.12.1...v5.12.2) (2026-11-10)

### Bug Fixes

* **filter:** report half-saved filter and view changes ([#648](https://github.com/Doist/todoist-cli/issues/648)) ([dd6be6c](https://github.com/Doist/todoist-cli/commit/dd6be6c58043097840aaf7af640b375f4af75c8b))

## [5.12.1](https://github.com/Doist/todoist-cli/compare/v5.12.0...v5.12.1) (2026-11-09)

### Bug Fixes

* **deps:** update dependency marked to v18.1.3 ([#644](https://github.com/Doist/todoist-cli/issues/644)) ([96e858c](https://github.com/Doist/todoist-cli/commit/96e858c9e3ed6303ca3da56a9d80c5307a82775a))

## [5.12.0](https://github.com/Doist/todoist-cli/compare/v5.11.1...v5.12.0) (2026-11-08)

### Features

* **task:** add `td task add-many` for creating many tasks at once ([#643](https://github.com/Doist/todoist-cli/issues/643)) ([ba5f7c6](https://github.com/Doist/todoist-cli/commit/ba5f7c648d8cf754fd90e49b827b6210f9f0ece2))

## [5.11.1](https://github.com/Doist/todoist-cli/compare/v5.11.0...v5.11.1) (2026-11-07)

### Bug Fixes

* fail fast when --stdin has nothing piped in ([#641](https://github.com/Doist/todoist-cli/issues/641)) ([ce2abe6](https://github.com/Doist/todoist-cli/commit/ce2abe6ff49e2ca3a24bf74686c33ed5643c6f27))

## [5.11.0](https://github.com/Doist/todoist-cli/compare/v5.10.1...v5.11.0) (2026-11-06)

### Features

* **filter:** save view style, grouping and sort on create and update ([#640](https://github.com/Doist/todoist-cli/issues/640)) ([f79c538](https://github.com/Doist/todoist-cli/commit/f79c538168bf1b4d79916631ad31421d79ae3873))

## [5.10.1](https://github.com/Doist/todoist-cli/compare/v5.10.0...v5.10.1) (2026-11-05)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v17.0.0 ([#639](https://github.com/Doist/todoist-cli/issues/639)) ([183a07c](https://github.com/Doist/todoist-cli/commit/183a07c4166065453b187e88ba87da716bad01dc)), closes [Doist/todoist-sdk-typescript#762](https://github.com/Doist/todoist-sdk-typescript/issues/762)

## [5.10.0](https://github.com/Doist/todoist-cli/compare/v5.9.2...v5.10.0) (2026-11-03)

### Features

* **project:** accept the table view style ([#630](https://github.com/Doist/todoist-cli/issues/630)) ([0c72baf](https://github.com/Doist/todoist-cli/commit/0c72baf1c7cbe00271c64814b099e3c51117c2ba))

## [5.9.2](https://github.com/Doist/todoist-cli/compare/v5.9.1...v5.9.2) (2026-11-02)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.13.1 ([#628](https://github.com/Doist/todoist-cli/issues/628)) ([00b0da1](https://github.com/Doist/todoist-cli/commit/00b0da1b8780f4e93781e3d425ff31d4125d288e))

## [5.9.1](https://github.com/Doist/todoist-cli/compare/v5.9.0...v5.9.1) (2026-11-02)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.13.0 ([#625](https://github.com/Doist/todoist-cli/issues/625)) ([f4d58e9](https://github.com/Doist/todoist-cli/commit/f4d58e969b52f09100b78e49c4507a4184b68a38))
* **deps:** update dependency marked to v18.1.2 ([#626](https://github.com/Doist/todoist-cli/issues/626)) ([2a5a76d](https://github.com/Doist/todoist-cli/commit/2a5a76d5bc7986ed2c8ffee0003017f2a044c56e))

## [5.9.0](https://github.com/Doist/todoist-cli/compare/v5.8.5...v5.9.0) (2026-10-31)

### Features

* enforce the plan's personal project limit ([#624](https://github.com/Doist/todoist-cli/issues/624)) ([75dad5e](https://github.com/Doist/todoist-cli/commit/75dad5ee9571b460cc3a536904e2734199c73d94))

## [5.8.5](https://github.com/Doist/todoist-cli/compare/v5.8.4...v5.8.5) (2026-10-31)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.11.1 ([#623](https://github.com/Doist/todoist-cli/issues/623)) ([03ebfb4](https://github.com/Doist/todoist-cli/commit/03ebfb441bbd6e66928eef9064a94c15b0b93aca))

## [5.8.4](https://github.com/Doist/todoist-cli/compare/v5.8.3...v5.8.4) (2026-10-29)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.9.0 ([#615](https://github.com/Doist/todoist-cli/issues/615)) ([15c0318](https://github.com/Doist/todoist-cli/commit/15c0318dedd03577f9b95be81530048806edde4c))

## [5.8.3](https://github.com/Doist/todoist-cli/compare/v5.8.2...v5.8.3) (2026-10-28)

### Bug Fixes

* send explicit Status field and effect removals ([#621](https://github.com/Doist/todoist-cli/issues/621)) ([0c85c30](https://github.com/Doist/todoist-cli/commit/0c85c307f2a6150e3c37d6bc33bbab35a0da8db4))

## [5.8.2](https://github.com/Doist/todoist-cli/compare/v5.8.1...v5.8.2) (2026-10-26)

### Bug Fixes

* **deps:** update dependency @napi-rs/keyring to v2.1.2 ([#619](https://github.com/Doist/todoist-cli/issues/619)) ([66bfceb](https://github.com/Doist/todoist-cli/commit/66bfceb80b664e18758bef73ef577aa968cd26f2))

## [5.8.1](https://github.com/Doist/todoist-cli/compare/v5.8.0...v5.8.1) (2026-10-24)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v1.7.2 ([#618](https://github.com/Doist/todoist-cli/issues/618)) ([7511a92](https://github.com/Doist/todoist-cli/commit/7511a9270f35a764979150dcfff79da0daeddf40)), closes [#424](https://github.com/Doist/todoist-cli/issues/424) [Doist/cli-core#158](https://github.com/Doist/cli-core/issues/158) [Doist/cli-core#155](https://github.com/Doist/cli-core/issues/155)

## [5.8.0](https://github.com/Doist/todoist-cli/compare/v5.7.0...v5.8.0) (2026-10-21)

### Features

* **status:** add --pause-activity to status set ([#609](https://github.com/Doist/todoist-cli/issues/609)) ([96ff7c9](https://github.com/Doist/todoist-cli/commit/96ff7c920114ed89aea72932441d798ef969cb07)), closes [Doist/Todoist#30700](https://github.com/Doist/Todoist/issues/30700) [Doist/Todoist#30700](https://github.com/Doist/Todoist/issues/30700) [Doist/Todoist#30700](https://github.com/Doist/Todoist/issues/30700) [#603](https://github.com/Doist/todoist-cli/issues/603)

## [5.7.0](https://github.com/Doist/todoist-cli/compare/v5.6.0...v5.7.0) (2026-10-21)

### Features

* **status:** add td status set with emoji, expiry and pause-notifications ([#603](https://github.com/Doist/todoist-cli/issues/603)) ([e949b15](https://github.com/Doist/todoist-cli/commit/e949b1559e1d8d9d14e5479d098d85e239415b73)), closes [#602](https://github.com/Doist/todoist-cli/issues/602) [#602](https://github.com/Doist/todoist-cli/issues/602) [Doist/comms-cli#77](https://github.com/Doist/comms-cli/issues/77) [Doist/todoist-sdk-typescript#703](https://github.com/Doist/todoist-sdk-typescript/issues/703)

## [5.6.0](https://github.com/Doist/todoist-cli/compare/v5.5.6...v5.6.0) (2026-10-21)

### Features

* **status:** add td status to show and clear the shared user status ([#602](https://github.com/Doist/todoist-cli/issues/602)) ([c2ddd2a](https://github.com/Doist/todoist-cli/commit/c2ddd2aa2672eaf848dc9a64467e012e847dcaae)), closes [Doist/todoist-sdk-typescript#703](https://github.com/Doist/todoist-sdk-typescript/issues/703) [Doist/comms-cli#77](https://github.com/Doist/comms-cli/issues/77) [#603](https://github.com/Doist/todoist-cli/issues/603)

## [5.5.6](https://github.com/Doist/todoist-cli/compare/v5.5.5...v5.5.6) (2026-10-21)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.7.0 ([#611](https://github.com/Doist/todoist-cli/issues/611)) ([70766ac](https://github.com/Doist/todoist-cli/commit/70766acb13a0f08df0889c5ee8db7fb73c0434ce))

## [5.5.5](https://github.com/Doist/todoist-cli/compare/v5.5.4...v5.5.5) (2026-10-20)

### Bug Fixes

* show the current icon on the auth result pages ([#601](https://github.com/Doist/todoist-cli/issues/601)) ([f434fa8](https://github.com/Doist/todoist-cli/commit/f434fa8dde640d21c99bff865f0d11269c68863f)), closes [#600](https://github.com/Doist/todoist-cli/issues/600) [#595](https://github.com/Doist/todoist-cli/issues/595)

## [5.5.4](https://github.com/Doist/todoist-cli/compare/v5.5.3...v5.5.4) (2026-10-20)

### Bug Fixes

* **deps:** update dependency marked to v18.1.1 ([#607](https://github.com/Doist/todoist-cli/issues/607)) ([fc938e5](https://github.com/Doist/todoist-cli/commit/fc938e59f397cf13b1f27d34edbf22b2cced6d00))
* **deps:** update dependency zod to v4.6.7 ([#608](https://github.com/Doist/todoist-cli/issues/608)) ([cd859f6](https://github.com/Doist/todoist-cli/commit/cd859f6b7f95f3b60b05b36a5e6c0bf47092a3fb))

## [5.5.3](https://github.com/Doist/todoist-cli/compare/v5.5.2...v5.5.3) (2026-10-19)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.5.0 ([#604](https://github.com/Doist/todoist-cli/issues/604)) ([f24cefa](https://github.com/Doist/todoist-cli/commit/f24cefa36c1abcba512599bcdbc21515aed21290))

## [5.5.2](https://github.com/Doist/todoist-cli/compare/v5.5.1...v5.5.2) (2026-10-17)

### Bug Fixes

* **deps:** update dependency zod to v4.6.6 ([#599](https://github.com/Doist/todoist-cli/issues/599)) ([6dcde89](https://github.com/Doist/todoist-cli/commit/6dcde89ff4214b370fe62467a9f29d19d1bdbca6))

## [5.5.1](https://github.com/Doist/todoist-cli/compare/v5.5.0...v5.5.1) (2026-10-16)

### Bug Fixes

* **deps:** update dependency @napi-rs/keyring to v2.1.1 ([#598](https://github.com/Doist/todoist-cli/issues/598)) ([c1d81bf](https://github.com/Doist/todoist-cli/commit/c1d81bf6dd58a1808734152fdc12462864c2370c))

## [5.5.0](https://github.com/Doist/todoist-cli/compare/v5.4.10...v5.5.0) (2026-10-14)

### Features

* **apps:** upload app icons with `td apps update --icon` ([#596](https://github.com/Doist/todoist-cli/issues/596)) ([8df2973](https://github.com/Doist/todoist-cli/commit/8df2973ff2c300907c45daf9bc3b6e3cdfd41d40)), closes [Doist/todoist-sdk-typescript#704](https://github.com/Doist/todoist-sdk-typescript/issues/704)

## [5.4.10](https://github.com/Doist/todoist-cli/compare/v5.4.9...v5.4.10) (2026-10-12)

### Bug Fixes

* **deps:** update dependency marked to v18.1.0 ([#591](https://github.com/Doist/todoist-cli/issues/591)) ([480c0e2](https://github.com/Doist/todoist-cli/commit/480c0e2d0cefa79a33d61c13b96818f2a7aae3b3))

## [5.4.9](https://github.com/Doist/todoist-cli/compare/v5.4.8...v5.4.9) (2026-10-07)

### Bug Fixes

* align agent-facing mutation output and help ([#585](https://github.com/Doist/todoist-cli/issues/585)) ([ca26a45](https://github.com/Doist/todoist-cli/commit/ca26a45e2b1cabc1c95ec17a56aab094ec42558a))

## [5.4.8](https://github.com/Doist/todoist-cli/compare/v5.4.7...v5.4.8) (2026-10-06)

### Bug Fixes

* **skills:** refresh installed skills on first run after an upgrade ([#581](https://github.com/Doist/todoist-cli/issues/581)) ([144bb39](https://github.com/Doist/todoist-cli/commit/144bb39ac08a0502a7632053339fba8b2d6bea41)), closes [#575](https://github.com/Doist/todoist-cli/issues/575)

## [5.4.7](https://github.com/Doist/todoist-cli/compare/v5.4.6...v5.4.7) (2026-10-06)

### Bug Fixes

* exit 1 when a command is missing its required argument ([#580](https://github.com/Doist/todoist-cli/issues/580)) ([60b2f73](https://github.com/Doist/todoist-cli/commit/60b2f7319ff8b65076e42b699e06969a00d53a63)), closes [#574](https://github.com/Doist/todoist-cli/issues/574)

## [5.4.6](https://github.com/Doist/todoist-cli/compare/v5.4.5...v5.4.6) (2026-10-06)

### Bug Fixes

* **refs:** validate IDs and resolve bare IDs before name matching ([#579](https://github.com/Doist/todoist-cli/issues/579)) ([aea9b4d](https://github.com/Doist/todoist-cli/commit/aea9b4d2ea003f0155bb296eafcb9c58645063ef)), closes [#572](https://github.com/Doist/todoist-cli/issues/572) [#573](https://github.com/Doist/todoist-cli/issues/573) [#576](https://github.com/Doist/todoist-cli/issues/576)

## [5.4.5](https://github.com/Doist/todoist-cli/compare/v5.4.4...v5.4.5) (2026-10-02)

### Bug Fixes

* **deps:** update dependency chalk to v6.0.1 ([#571](https://github.com/Doist/todoist-cli/issues/571)) ([534e4a7](https://github.com/Doist/todoist-cli/commit/534e4a7c73641b330e7699316595107211f7d337))

## [5.4.4](https://github.com/Doist/todoist-cli/compare/v5.4.3...v5.4.4) (2026-10-01)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.3.1 ([#569](https://github.com/Doist/todoist-cli/issues/569)) ([9326e12](https://github.com/Doist/todoist-cli/commit/9326e1262b4f9030cc8d0bf15eae5046ac98792c))

## [5.4.3](https://github.com/Doist/todoist-cli/compare/v5.4.2...v5.4.3) (2026-09-29)

### Bug Fixes

* **deps:** update dependency marked to v18.0.14 ([#567](https://github.com/Doist/todoist-cli/issues/567)) ([c8f3d13](https://github.com/Doist/todoist-cli/commit/c8f3d13085ebb8dbbd334d7d00c04f20f05caa1b))

## [5.4.2](https://github.com/Doist/todoist-cli/compare/v5.4.1...v5.4.2) (2026-09-24)

### Bug Fixes

* **auth:** honour TD_USER in auth token view ([#563](https://github.com/Doist/todoist-cli/issues/563)) ([5791a74](https://github.com/Doist/todoist-cli/commit/5791a743dffec62d2ba93407de26f7de1cdf139a))

## [5.4.1](https://github.com/Doist/todoist-cli/compare/v5.4.0...v5.4.1) (2026-09-23)

### Bug Fixes

* **deps:** update dependency zod to v4.6.5 ([#561](https://github.com/Doist/todoist-cli/issues/561)) ([47c1ab6](https://github.com/Doist/todoist-cli/commit/47c1ab61ad79b28138552ad4a81d1b0d3225b269))

## [5.4.0](https://github.com/Doist/todoist-cli/compare/v5.3.12...v5.4.0) (2026-09-23)

### Features

* **auth:** read TD_USER as the fallback for --user ([#536](https://github.com/Doist/todoist-cli/issues/536)) ([fb38a16](https://github.com/Doist/todoist-cli/commit/fb38a160264bdf673fafe5ed8452bf15b6d1e26b)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)
* **doctor:** check installed extensions ([#538](https://github.com/Doist/todoist-cli/issues/538)) ([a4c4229](https://github.com/Doist/todoist-cli/commit/a4c422903b835614fcd5a45372338012af99d820)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)
* **extensions:** core types, naming and manifests ([#521](https://github.com/Doist/todoist-cli/issues/521)) ([c5a7431](https://github.com/Doist/todoist-cli/commit/c5a7431938a591b5bf109ad1d41a6175c025de26)), closes [#520](https://github.com/Doist/todoist-cli/issues/520) [#522](https://github.com/Doist/todoist-cli/issues/522) [#523](https://github.com/Doist/todoist-cli/issues/523) [#524](https://github.com/Doist/todoist-cli/issues/524) [#525](https://github.com/Doist/todoist-cli/issues/525) [#526](https://github.com/Doist/todoist-cli/issues/526) [#527](https://github.com/Doist/todoist-cli/issues/527)
* **extensions:** discover installed extensions ([#522](https://github.com/Doist/todoist-cli/issues/522)) ([b6906dc](https://github.com/Doist/todoist-cli/commit/b6906dce5ca5f26ed19382c30d8f749354c47a10)), closes [#521](https://github.com/Doist/todoist-cli/issues/521) [#523](https://github.com/Doist/todoist-cli/issues/523) [#524](https://github.com/Doist/todoist-cli/issues/524) [#525](https://github.com/Doist/todoist-cli/issues/525) [#526](https://github.com/Doist/todoist-cli/issues/526) [#527](https://github.com/Doist/todoist-cli/issues/527)
* **extensions:** git, npm and GitHub helpers, and removal ([#524](https://github.com/Doist/todoist-cli/issues/524)) ([42d6d08](https://github.com/Doist/todoist-cli/commit/42d6d087bcc9c48a5fe05c009998a852b616d7fc)), closes [#521](https://github.com/Doist/todoist-cli/issues/521) [#522](https://github.com/Doist/todoist-cli/issues/522) [#523](https://github.com/Doist/todoist-cli/issues/523) [#525](https://github.com/Doist/todoist-cli/issues/525) [#526](https://github.com/Doist/todoist-cli/issues/526) [#527](https://github.com/Doist/todoist-cli/issues/527)
* **extensions:** install extensions ([#525](https://github.com/Doist/todoist-cli/issues/525)) ([6a3ded9](https://github.com/Doist/todoist-cli/commit/6a3ded9f86aa23a214e0e74186dc4f1518a51e81)), closes [#521](https://github.com/Doist/todoist-cli/issues/521) [#522](https://github.com/Doist/todoist-cli/issues/522) [#523](https://github.com/Doist/todoist-cli/issues/523) [#524](https://github.com/Doist/todoist-cli/issues/524) [#526](https://github.com/Doist/todoist-cli/issues/526) [#527](https://github.com/Doist/todoist-cli/issues/527)
* **extensions:** install, upgrade and remove commands ([#534](https://github.com/Doist/todoist-cli/issues/534)) ([fcd2cf7](https://github.com/Doist/todoist-cli/commit/fcd2cf73e7940d1f46d3cfce76e0182ff8b99887)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)
* **extensions:** pass-through commands and the unknown-command hint ([#535](https://github.com/Doist/todoist-cli/issues/535)) ([a14d3e7](https://github.com/Doist/todoist-cli/commit/a14d3e7cf7f8bb023ce99dfb0b13058a7ee03881)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)
* **extensions:** run extensions ([#523](https://github.com/Doist/todoist-cli/issues/523)) ([07fd458](https://github.com/Doist/todoist-cli/commit/07fd4582593b706e3bd0f67aa2c400eb729b152d)), closes [#521](https://github.com/Doist/todoist-cli/issues/521) [#522](https://github.com/Doist/todoist-cli/issues/522) [#524](https://github.com/Doist/todoist-cli/issues/524) [#525](https://github.com/Doist/todoist-cli/issues/525) [#526](https://github.com/Doist/todoist-cli/issues/526) [#527](https://github.com/Doist/todoist-cli/issues/527)
* **extensions:** scaffold a new extension with `td extension create` ([#542](https://github.com/Doist/todoist-cli/issues/542)) ([76dc592](https://github.com/Doist/todoist-cli/commit/76dc592e2b5851bc2c62f221b82cb58e01de1a20))
* **extensions:** the extension command group, list and exec ([#533](https://github.com/Doist/todoist-cli/issues/533)) ([f15a30d](https://github.com/Doist/todoist-cli/commit/f15a30d609382f916de2d030dde3e96b56058bbd)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)
* **extensions:** the extension manager facade ([#527](https://github.com/Doist/todoist-cli/issues/527)) ([bcd84b6](https://github.com/Doist/todoist-cli/commit/bcd84b6e88b4fe4767b7c0c3b2626ee5ffecd617)), closes [#521](https://github.com/Doist/todoist-cli/issues/521) [#522](https://github.com/Doist/todoist-cli/issues/522) [#523](https://github.com/Doist/todoist-cli/issues/523) [#524](https://github.com/Doist/todoist-cli/issues/524) [#525](https://github.com/Doist/todoist-cli/issues/525) [#526](https://github.com/Doist/todoist-cli/issues/526)
* **extensions:** upgrade extensions ([#526](https://github.com/Doist/todoist-cli/issues/526)) ([4569d11](https://github.com/Doist/todoist-cli/commit/4569d11ac0092fd841110f2216f190e8cace0e5a)), closes [#521](https://github.com/Doist/todoist-cli/issues/521) [#522](https://github.com/Doist/todoist-cli/issues/522) [#523](https://github.com/Doist/todoist-cli/issues/523) [#524](https://github.com/Doist/todoist-cli/issues/524) [#525](https://github.com/Doist/todoist-cli/issues/525) [#527](https://github.com/Doist/todoist-cli/issues/527)
* **paths:** resolve the per-user data and state directories ([#531](https://github.com/Doist/todoist-cli/issues/531)) ([e84bc0d](https://github.com/Doist/todoist-cli/commit/e84bc0d6d398d2dd87ff1c2199fa8aa26468bd24)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)
* **td:** wire extensions into the CLI ([#537](https://github.com/Doist/todoist-cli/issues/537)) ([6f7021c](https://github.com/Doist/todoist-cli/commit/6f7021c05c47cc9945b62ce3a70d403a7f56c093)), closes [#539](https://github.com/Doist/todoist-cli/issues/539)

### Bug Fixes

* **extensions:** stop a manifest range from breaking the extension ([#541](https://github.com/Doist/todoist-cli/issues/541)) ([78e918e](https://github.com/Doist/todoist-cli/commit/78e918e9f9e2aba018c446f040d7cbe6a48d38ea))

## [5.3.12](https://github.com/Doist/todoist-cli/compare/v5.3.11...v5.3.12) (2026-09-22)

### Bug Fixes

* **task:** Strip leading `@` from `--labels` values ([#554](https://github.com/Doist/todoist-cli/issues/554)) ([ff58d9f](https://github.com/Doist/todoist-cli/commit/ff58d9f9d96dd471cc906b15c328a4ebf945c117)), closes [#550](https://github.com/Doist/todoist-cli/issues/550)

## [5.3.11](https://github.com/Doist/todoist-cli/compare/v5.3.10...v5.3.11) (2026-09-22)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v1.6.0 ([#557](https://github.com/Doist/todoist-cli/issues/557)) ([19bbd3e](https://github.com/Doist/todoist-cli/commit/19bbd3e3404e4b2c812eb772c4a805af2cc9d509))
* **deps:** update dependency open to v11.0.4 ([#558](https://github.com/Doist/todoist-cli/issues/558)) ([4ecfabf](https://github.com/Doist/todoist-cli/commit/4ecfabfca264ff1784a0d99d6b5a28f73784bea7))

## [5.3.10](https://github.com/Doist/todoist-cli/compare/v5.3.9...v5.3.10) (2026-09-21)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v15.3.0 ([#552](https://github.com/Doist/todoist-cli/issues/552)) ([91e5694](https://github.com/Doist/todoist-cli/commit/91e56944110e7395280f06aea022b645ec08a26b))

## [5.3.9](https://github.com/Doist/todoist-cli/compare/v5.3.8...v5.3.9) (2026-09-19)

### Bug Fixes

* **deps:** update dependency @napi-rs/keyring to v2.1.0 ([#551](https://github.com/Doist/todoist-cli/issues/551)) ([9874592](https://github.com/Doist/todoist-cli/commit/9874592c6f5c620e4e634e4bbca21abb94a99dd4))

## [5.3.8](https://github.com/Doist/todoist-cli/compare/v5.3.7...v5.3.8) (2026-09-18)

### Bug Fixes

* **deps:** update dependency marked to v18.0.13 ([#549](https://github.com/Doist/todoist-cli/issues/549)) ([14c1131](https://github.com/Doist/todoist-cli/commit/14c1131cc4367813958cfb1eec7d00531f1e1d5b))

## [5.3.7](https://github.com/Doist/todoist-cli/compare/v5.3.6...v5.3.7) (2026-09-16)

### Bug Fixes

* **deps:** update dependency open to v11.0.3 ([#548](https://github.com/Doist/todoist-cli/issues/548)) ([4cd2a1b](https://github.com/Doist/todoist-cli/commit/4cd2a1b96282ccf2e15c264e19d1273265a78636))

## [5.3.6](https://github.com/Doist/todoist-cli/compare/v5.3.5...v5.3.6) (2026-09-15)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v1.5.0 ([#546](https://github.com/Doist/todoist-cli/issues/546)) ([d87970c](https://github.com/Doist/todoist-cli/commit/d87970c7c553ca899dc0279709f5f8c9746eae26))

## [5.3.5](https://github.com/Doist/todoist-cli/compare/v5.3.4...v5.3.5) (2026-09-14)

### Bug Fixes

* **deps:** update dependency marked to v18.0.12 ([#544](https://github.com/Doist/todoist-cli/issues/544)) ([f19a295](https://github.com/Doist/todoist-cli/commit/f19a29565f0d45d20025b6d7fd0c7c6e89e1fb10))

## [5.3.4](https://github.com/Doist/todoist-cli/compare/v5.3.3...v5.3.4) (2026-09-11)

### Bug Fixes

* omit status suffixes from abbreviated user names ([#543](https://github.com/Doist/todoist-cli/issues/543)) ([12a3bba](https://github.com/Doist/todoist-cli/commit/12a3bba78dcab3a6fabecc67e0e86f07782bc907))

## [5.3.3](https://github.com/Doist/todoist-cli/compare/v5.3.2...v5.3.3) (2026-09-11)

### Bug Fixes

* **text:** slice and index name strings by code point, not code unit ([#507](https://github.com/Doist/todoist-cli/issues/507)) ([c9c91d8](https://github.com/Doist/todoist-cli/commit/c9c91d8d3e88b0493f4623e3ad09be85d13899d9))

## [5.3.2](https://github.com/Doist/todoist-cli/compare/v5.3.1...v5.3.2) (2026-09-10)

### Bug Fixes

* **deps:** update dependency oauth4webapi to v3.8.8 ([#518](https://github.com/Doist/todoist-cli/issues/518)) ([10dc574](https://github.com/Doist/todoist-cli/commit/10dc574f00e4b7b0cf1a334c5fa13deb355dbebf))

## [5.3.1](https://github.com/Doist/todoist-cli/compare/v5.3.0...v5.3.1) (2026-09-10)

### Bug Fixes

* **deps:** update dependency commander to v15 ([#516](https://github.com/Doist/todoist-cli/issues/516)) ([8364e18](https://github.com/Doist/todoist-cli/commit/8364e18cb6f0d6c9045e86c5c50f030b50b555a4))

## [5.3.0](https://github.com/Doist/todoist-cli/compare/v5.2.2...v5.3.0) (2026-09-08)

### Features

* **filter:** read a filter query in the account language ([#513](https://github.com/Doist/todoist-cli/issues/513)) ([f048347](https://github.com/Doist/todoist-cli/commit/f04834700d82d50ef92d578211d5609fe434111a))

## [5.2.2](https://github.com/Doist/todoist-cli/compare/v5.2.1...v5.2.2) (2026-09-07)

### Bug Fixes

* **deps:** update dependency @napi-rs/keyring to v2 ([#510](https://github.com/Doist/todoist-cli/issues/510)) ([01d5e76](https://github.com/Doist/todoist-cli/commit/01d5e76c316d6b2058bed92a15577404dca22453))

## [5.2.1](https://github.com/Doist/todoist-cli/compare/v5.2.0...v5.2.1) (2026-09-04)

### Bug Fixes

* **deps:** update dependency open to v11.0.2 ([#505](https://github.com/Doist/todoist-cli/issues/505)) ([bfbb339](https://github.com/Doist/todoist-cli/commit/bfbb33915f0630548925b293ee0887a0225b544d))

## [5.2.0](https://github.com/Doist/todoist-cli/compare/v5.1.3...v5.2.0) (2026-09-02)

### Features

* **filter:** add --description to filter create and update ([#486](https://github.com/Doist/todoist-cli/issues/486)) ([2e32cb8](https://github.com/Doist/todoist-cli/commit/2e32cb86954e11c093493d5f1fed76c002b358ea)), closes [Doist/Todoist#29669](https://github.com/Doist/Todoist/issues/29669)

## [5.1.3](https://github.com/Doist/todoist-cli/compare/v5.1.2...v5.1.3) (2026-08-31)

### Bug Fixes

* **deps:** update dependency marked to v18.0.11 ([#501](https://github.com/Doist/todoist-cli/issues/501)) ([4dc485e](https://github.com/Doist/todoist-cli/commit/4dc485eca37507d35089a2932dabb84f612e15e0))

## [5.1.2](https://github.com/Doist/todoist-cli/compare/v5.1.1...v5.1.2) (2026-08-28)

### Bug Fixes

* update Todoist SDK to 15.0.2 ([#498](https://github.com/Doist/todoist-cli/issues/498)) ([f1caf5f](https://github.com/Doist/todoist-cli/commit/f1caf5f89cc5cbae70fe72cb2d25a46f2f91157f))

## [5.1.1](https://github.com/Doist/todoist-cli/compare/v5.1.0...v5.1.1) (2026-08-28)

### Bug Fixes

* update Todoist SDK to 15.0.1 ([#497](https://github.com/Doist/todoist-cli/issues/497)) ([5025a1e](https://github.com/Doist/todoist-cli/commit/5025a1eb4db7e34e0268aa5fd587c983cf68275c))

## [5.1.0](https://github.com/Doist/todoist-cli/compare/v5.0.0...v5.1.0) (2026-08-27)

### Features

* add ids-only output mode ([#495](https://github.com/Doist/todoist-cli/issues/495)) ([d63187c](https://github.com/Doist/todoist-cli/commit/d63187c3177d23a080b1adb9cd00e3f9a585aca6))

## [5.0.0](https://github.com/Doist/todoist-cli/compare/v4.0.0...v5.0.0) (2026-08-27)

### ⚠ BREAKING CHANGES

* **activity:** remove markdown output mode (#496)

### Features

* **activity:** remove markdown output mode ([#496](https://github.com/Doist/todoist-cli/issues/496)) ([a1cf38d](https://github.com/Doist/todoist-cli/commit/a1cf38d22222d474c39fb086c22f70375647fd84))

## [4.0.0](https://github.com/Doist/todoist-cli/compare/v3.3.2...v4.0.0) (2026-08-26)

### ⚠ BREAKING CHANGES

* build and parse Todoist URLs with the SDK (#494)

### Features

* build and parse Todoist URLs with the SDK ([#494](https://github.com/Doist/todoist-cli/issues/494)) ([312202b](https://github.com/Doist/todoist-cli/commit/312202b848a984f1771e13aeef58d2366d97a31c))

## [3.3.2](https://github.com/Doist/todoist-cli/compare/v3.3.1...v3.3.2) (2026-08-25)

### Bug Fixes

* pin the changelog preset to a version semantic-release can render ([#493](https://github.com/Doist/todoist-cli/issues/493)) ([0810ecf](https://github.com/Doist/todoist-cli/commit/0810ecf5586d5f5abbc4369939af8faf86e8c6c2))
* use the fetch the SDK pairs with its dispatcher ([#492](https://github.com/Doist/todoist-cli/issues/492)) ([9f31932](https://github.com/Doist/todoist-cli/commit/9f31932b993e89e76d6ca2486539d18dbae47b86))

## [3.3.1](https://github.com/Doist/todoist-cli/compare/v3.3.0...v3.3.1) (2026-08-24)

## [3.3.0](https://github.com/Doist/todoist-cli/compare/v3.2.3...v3.3.0) (2026-08-21)

## [3.2.3](https://github.com/Doist/todoist-cli/compare/v3.2.2...v3.2.3) (2026-08-20)

## [3.2.2](https://github.com/Doist/todoist-cli/compare/v3.2.1...v3.2.2) (2026-08-20)

## [3.2.1](https://github.com/Doist/todoist-cli/compare/v3.2.0...v3.2.1) (2026-08-19)

## [3.2.0](https://github.com/Doist/todoist-cli/compare/v3.1.9...v3.2.0) (2026-08-18)

## [3.1.9](https://github.com/Doist/todoist-cli/compare/v3.1.8...v3.1.9) (2026-08-17)

## [3.1.8](https://github.com/Doist/todoist-cli/compare/v3.1.7...v3.1.8) (2026-08-11)

## [3.1.7](https://github.com/Doist/todoist-cli/compare/v3.1.6...v3.1.7) (2026-08-10)

## [3.1.6](https://github.com/Doist/todoist-cli/compare/v3.1.5...v3.1.6) (2026-08-10)

## [3.1.5](https://github.com/Doist/todoist-cli/compare/v3.1.4...v3.1.5) (2026-08-07)

## [3.1.4](https://github.com/Doist/todoist-cli/compare/v3.1.3...v3.1.4) (2026-08-05)

## [3.1.3](https://github.com/Doist/todoist-cli/compare/v3.1.2...v3.1.3) (2026-08-04)

## [3.1.2](https://github.com/Doist/todoist-cli/compare/v3.1.1...v3.1.2) (2026-08-01)

## [3.1.1](https://github.com/Doist/todoist-cli/compare/v3.1.0...v3.1.1) (2026-07-30)

## [3.1.0](https://github.com/Doist/todoist-cli/compare/v3.0.6...v3.1.0) (2026-07-30)

## [3.0.6](https://github.com/Doist/todoist-cli/compare/v3.0.5...v3.0.6) (2026-07-29)

## [3.0.5](https://github.com/Doist/todoist-cli/compare/v3.0.4...v3.0.5) (2026-07-28)

## [3.0.4](https://github.com/Doist/todoist-cli/compare/v3.0.3...v3.0.4) (2026-07-27)

## [3.0.3](https://github.com/Doist/todoist-cli/compare/v3.0.2...v3.0.3) (2026-07-27)

## [3.0.2](https://github.com/Doist/todoist-cli/compare/v3.0.1...v3.0.2) (2026-07-24)

## [3.0.1](https://github.com/Doist/todoist-cli/compare/v3.0.0...v3.0.1) (2026-07-24)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v1 ([#439](https://github.com/Doist/todoist-cli/issues/439)) ([7bad7a7](https://github.com/Doist/todoist-cli/commit/7bad7a7f703e9ca00d45d752bd27dfe6341c2429))

## [3.0.0](https://github.com/Doist/todoist-cli/compare/v2.1.0...v3.0.0) (2026-07-16)

### ⚠ BREAKING CHANGES

* require node >=24, test on 24 & 26, support npm >=11 (#433)

### Features

* require node >=24, test on 24 & 26, support npm >=11 ([#433](https://github.com/Doist/todoist-cli/issues/433)) ([d97e7f4](https://github.com/Doist/todoist-cli/commit/d97e7f412120adca7e93ae5e4753629e0d5440f8))

## [2.1.0](https://github.com/Doist/todoist-cli/compare/v2.0.1...v2.1.0) (2026-07-15)

### Features

* **apps:** add --name and --description to apps update ([#431](https://github.com/Doist/todoist-cli/issues/431)) ([a325f0e](https://github.com/Doist/todoist-cli/commit/a325f0e49b7e995d043af231a60f64060983f31f))

## [2.0.1](https://github.com/Doist/todoist-cli/compare/v2.0.0...v2.0.1) (2026-07-15)

### Bug Fixes

* **deps:** update dependency marked to v18.0.6 ([#430](https://github.com/Doist/todoist-cli/issues/430)) ([2ac46e6](https://github.com/Doist/todoist-cli/commit/2ac46e6c65c9022731b271b1bb7fab3519ea5ea3))

## [2.0.0](https://github.com/Doist/todoist-cli/compare/v1.76.1...v2.0.0) (2026-07-13)

### ⚠ BREAKING CHANGES

* Removal of Goals (BETA)

### Features

* Removal of Goals (BETA) ([096eaec](https://github.com/Doist/todoist-cli/commit/096eaeca5c53faa346d4b39fb512009e7b73056e))

## [1.76.1](https://github.com/Doist/todoist-cli/compare/v1.76.0...v1.76.1) (2026-07-07)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v10.5.1 ([#421](https://github.com/Doist/todoist-cli/issues/421)) ([19d0c25](https://github.com/Doist/todoist-cli/commit/19d0c256b338f2288cacf63e95e9e9da33f2f0e4))

## [1.76.0](https://github.com/Doist/todoist-cli/compare/v1.75.3...v1.76.0) (2026-07-06)

### Features

* **apps:** add --set-webhook-url to apps update ([#420](https://github.com/Doist/todoist-cli/issues/420)) ([449583f](https://github.com/Doist/todoist-cli/commit/449583f9a9d0edad84e286f32e511ec28a7ee61a))

## [1.75.3](https://github.com/Doist/todoist-cli/compare/v1.75.2...v1.75.3) (2026-06-29)

### Bug Fixes

* install Pi skills in agent directory ([#414](https://github.com/Doist/todoist-cli/issues/414)) ([97c1cac](https://github.com/Doist/todoist-cli/commit/97c1cac36da2e0d63a39d77baac95cebaca75a22))

## [1.75.2](https://github.com/Doist/todoist-cli/compare/v1.75.1...v1.75.2) (2026-06-24)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v10.5.0 ([#409](https://github.com/Doist/todoist-cli/issues/409)) ([2cd1e97](https://github.com/Doist/todoist-cli/commit/2cd1e9796c53b8b01ff11dc0480121bc7411b495))

## [1.75.1](https://github.com/Doist/todoist-cli/compare/v1.75.0...v1.75.1) (2026-06-23)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v0.26.0 ([#408](https://github.com/Doist/todoist-cli/issues/408)) ([a9d1ddb](https://github.com/Doist/todoist-cli/commit/a9d1ddb487a8e894fd60cd7621379e89f337afee))

## [1.75.0](https://github.com/Doist/todoist-cli/compare/v1.74.0...v1.75.0) (2026-06-16)

### Features

* **project:** add description to create, update, and view ([#395](https://github.com/Doist/todoist-cli/issues/395)) ([d80570f](https://github.com/Doist/todoist-cli/commit/d80570f31012e2d38db6b54257a0cc6dc6917126))

## [1.74.0](https://github.com/Doist/todoist-cli/compare/v1.73.4...v1.74.0) (2026-06-11)

### Features

* **section:** add description to create and update ([#396](https://github.com/Doist/todoist-cli/issues/396)) ([a2ccb4e](https://github.com/Doist/todoist-cli/commit/a2ccb4e19458a3d43a6c3d793956bb39f88a59ff))

## [1.73.4](https://github.com/Doist/todoist-cli/compare/v1.73.3...v1.73.4) (2026-06-11)

### Bug Fixes

* **deps:** update dependency @doist/cli-core to v0.25.1 ([#394](https://github.com/Doist/todoist-cli/issues/394)) ([a2f5582](https://github.com/Doist/todoist-cli/commit/a2f5582373bd05bd1899391ed93657696c3f11f4))

## [1.73.3](https://github.com/Doist/todoist-cli/compare/v1.73.2...v1.73.3) (2026-06-10)

### Bug Fixes

* **deps:** update dependency marked to v18.0.5 ([#393](https://github.com/Doist/todoist-cli/issues/393)) ([80c2094](https://github.com/Doist/todoist-cli/commit/80c2094ef36054531d35c5cd1c05d7b260d95ec2))

## [1.73.2](https://github.com/Doist/todoist-cli/compare/v1.73.1...v1.73.2) (2026-06-09)

### Bug Fixes

* **deps:** Updates `@doist/todoist-sdk` to 10.3.2. ([#392](https://github.com/Doist/todoist-cli/issues/392)) ([127abcf](https://github.com/Doist/todoist-cli/commit/127abcfd49da4190e9d10a0d874e061e2facab05))

## [1.73.1](https://github.com/Doist/todoist-cli/compare/v1.73.0...v1.73.1) (2026-06-08)

### Bug Fixes

* bump Todoist SDK to 10.3.1 ([496f891](https://github.com/Doist/todoist-cli/commit/496f89169d8c47b7099b648c3cc1109c9ac0a0c9))

## [1.73.0](https://github.com/Doist/todoist-cli/compare/v1.72.1...v1.73.0) (2026-06-05)

### Features

* **apps:** Add delete command ([#385](https://github.com/Doist/todoist-cli/issues/385)) ([480f41b](https://github.com/Doist/todoist-cli/commit/480f41b3daaf2adaa31e1d287c511c2c6f34530e)), closes [#383](https://github.com/Doist/todoist-cli/issues/383)

## [1.72.1](https://github.com/Doist/todoist-cli/compare/v1.72.0...v1.72.1) (2026-06-04)

### Bug Fixes

* **deps:** update dependency date-fns to v4.4.0 ([#381](https://github.com/Doist/todoist-cli/issues/381)) ([bdcbe71](https://github.com/Doist/todoist-cli/commit/bdcbe71b4b34e8c2e784036a7e19cf3cd43226a3))

## [1.72.0](https://github.com/Doist/todoist-cli/compare/v1.71.0...v1.72.0) (2026-06-02)

### Features

* **apps:** show UI extensions and install URL in `apps view` ([#377](https://github.com/Doist/todoist-cli/issues/377)) ([53d9fe6](https://github.com/Doist/todoist-cli/commit/53d9fe6cb6b0be6fd17d6096d7cd54d38c4bdfda))

## [1.71.0](https://github.com/Doist/todoist-cli/compare/v1.70.0...v1.71.0) (2026-06-02)

### Features

* **auth:** add `--no-browser-open` to `auth login` ([#376](https://github.com/Doist/todoist-cli/issues/376)) ([90ee8ec](https://github.com/Doist/todoist-cli/commit/90ee8ecf0112b8e7ae712cd05bb3debbdca391a8))

## [1.70.0](https://github.com/Doist/todoist-cli/compare/v1.69.3...v1.70.0) (2026-05-29)

### Features

* **project:** add `project share` to invite a collaborator ([#373](https://github.com/Doist/todoist-cli/issues/373)) ([514d0fd](https://github.com/Doist/todoist-cli/commit/514d0fd830aaf523933a3fdac3988bfc2fd15dc9))

## [1.69.3](https://github.com/Doist/todoist-cli/compare/v1.69.2...v1.69.3) (2026-05-28)

### Bug Fixes

* **deps:** update dependency date-fns to v4.3.0 ([#371](https://github.com/Doist/todoist-cli/issues/371)) ([76b0c57](https://github.com/Doist/todoist-cli/commit/76b0c57d5d3e8108838ec96ef6acd9ddf40dfa4f))

## [1.69.2](https://github.com/Doist/todoist-cli/compare/v1.69.1...v1.69.2) (2026-05-26)

### Bug Fixes

* **deps:** update dependency date-fns to v4.2.1 ([#369](https://github.com/Doist/todoist-cli/issues/369)) ([55f218a](https://github.com/Doist/todoist-cli/commit/55f218a8176305068414664ec6e0bd1075d32f38))

## [1.69.1](https://github.com/Doist/todoist-cli/compare/v1.69.0...v1.69.1) (2026-05-25)

### Bug Fixes

* **deps:** update dependency marked to v18.0.4 ([#364](https://github.com/Doist/todoist-cli/issues/364)) ([34793c1](https://github.com/Doist/todoist-cli/commit/34793c1827cee19c0c53aff29b7b3e3e3f9f715e))

## [1.69.0](https://github.com/Doist/todoist-cli/compare/v1.68.0...v1.69.0) (2026-05-24)

### Features

* rename `td user` to `td accounts` and adopt cli-core account attachers ([#360](https://github.com/Doist/todoist-cli/issues/360)) ([73a0b77](https://github.com/Doist/todoist-cli/commit/73a0b771daa46f4fe3be4a303c91580f97c6b3d3))

## [1.68.0](https://github.com/Doist/todoist-cli/compare/v1.67.1...v1.68.0) (2026-05-23)

### Features

* **billing:** add billing commands and billing OAuth scope ([#356](https://github.com/Doist/todoist-cli/issues/356)) ([41ab8ba](https://github.com/Doist/todoist-cli/commit/41ab8ba4f0043773a697cf5e45eb819da7f56ded))

## [1.67.1](https://github.com/Doist/todoist-cli/compare/v1.67.0...v1.67.1) (2026-05-22)

### Bug Fixes

* Update @doist/cli-core to 0.21.0 ([#358](https://github.com/Doist/todoist-cli/issues/358)) ([d1637ff](https://github.com/Doist/todoist-cli/commit/d1637ffd064ec3883e1e4d0290b360219d715f3b))

## [1.67.0](https://github.com/Doist/todoist-cli/compare/v1.66.0...v1.67.0) (2026-05-19)

### Features

* **reminder:** support urgent reminders (iOS 26) ([#351](https://github.com/Doist/todoist-cli/issues/351)) ([9ca0da5](https://github.com/Doist/todoist-cli/commit/9ca0da551b27232218d1d386bd4343e16a8e14af))

## [1.66.0](https://github.com/Doist/todoist-cli/compare/v1.65.0...v1.66.0) (2026-05-19)

### Features

* add section reorder command ([#349](https://github.com/Doist/todoist-cli/issues/349)) ([fc87e70](https://github.com/Doist/todoist-cli/commit/fc87e7038865485c4e6bf1be7b8c337de60a3063))

## [1.65.0](https://github.com/Doist/todoist-cli/compare/v1.64.0...v1.65.0) (2026-05-18)

### Features

* td goal CLI command ([#218](https://github.com/Doist/todoist-cli/issues/218)) ([81fea00](https://github.com/Doist/todoist-cli/commit/81fea0066080d13ada73801a7b941e281c4a9294))

### Bug Fixes

* **goal:** address review feedback from doistbot ([2484b59](https://github.com/Doist/todoist-cli/commit/2484b59641db6048157c582af3caf279dfa4e2cd))
* **goal:** include description in JSON output ([#268](https://github.com/Doist/todoist-cli/issues/268)) ([cefe909](https://github.com/Doist/todoist-cli/commit/cefe9090cff798e1376f3e81f2c2ae87bf8633fa))
* **goal:** use *TaskCount progress fields from SDK 9.1.0-next.2 ([#263](https://github.com/Doist/todoist-cli/issues/263)) ([9b3a026](https://github.com/Doist/todoist-cli/commit/9b3a02636dcf2e21e314cdc1a9dfb1afe1b3cb1d)), closes [Doist/todoist-sdk-typescript#567](https://github.com/Doist/todoist-sdk-typescript/issues/567)

## [1.64.0](https://github.com/Doist/todoist-cli/compare/v1.63.2...v1.64.0) (2026-05-15)

### Features

* **auth:** adopt cli-core 0.12.0 multi-user TokenStore contract ([#340](https://github.com/Doist/todoist-cli/issues/340)) ([6b4e7f7](https://github.com/Doist/todoist-cli/commit/6b4e7f732c1d734084489ce849e8c3e6df009b32))

## [1.63.2](https://github.com/Doist/todoist-cli/compare/v1.63.1...v1.63.2) (2026-05-14)

### Bug Fixes

* **comment:** make `comment add --file` actually upload the file ([#337](https://github.com/Doist/todoist-cli/issues/337)) ([48aa467](https://github.com/Doist/todoist-cli/commit/48aa467035318fdb28b049eb6534133df120b5ea))

## [1.63.1](https://github.com/Doist/todoist-cli/compare/v1.63.0...v1.63.1) (2026-05-13)

### Bug Fixes

* forward arrayBuffer on tracked-fetch wrapper for binary attachments ([#338](https://github.com/Doist/todoist-cli/issues/338)) ([8ca5598](https://github.com/Doist/todoist-cli/commit/8ca559855c0e4d8cfa7f8ede1f6c89324f008f8d))

## [1.63.0](https://github.com/Doist/todoist-cli/compare/v1.62.2...v1.63.0) (2026-05-12)

### Features

* **project:** add `--parent` on update and new `reorder` command ([#330](https://github.com/Doist/todoist-cli/issues/330)) ([f32f56a](https://github.com/Doist/todoist-cli/commit/f32f56adefee35943cd9fc43b592b6ad75591240))

## [1.62.2](https://github.com/Doist/todoist-cli/compare/v1.62.1...v1.62.2) (2026-05-11)

### Bug Fixes

* **task:** add --no-labels flag to clear labels on update ([#327](https://github.com/Doist/todoist-cli/issues/327)) ([20d13af](https://github.com/Doist/todoist-cli/commit/20d13afac05970b98551cbf802ee47473e6d15b8)), closes [#326](https://github.com/Doist/todoist-cli/issues/326)

## [1.62.1](https://github.com/Doist/todoist-cli/compare/v1.62.0...v1.62.1) (2026-05-09)

### Bug Fixes

* **deps:** bump @doist/todoist-sdk to 10.1.3 for Node 26 gzip fix ([#320](https://github.com/Doist/todoist-cli/issues/320)) ([022d634](https://github.com/Doist/todoist-cli/commit/022d634df37d2aa22e8c6f78c2450c7f7dfedf92))

## [1.62.0](https://github.com/Doist/todoist-cli/compare/v1.61.2...v1.62.0) (2026-05-07)

### Features

* GitHub Copilot Skill Installation Instructions ([#315](https://github.com/Doist/todoist-cli/issues/315)) ([8704f4b](https://github.com/Doist/todoist-cli/commit/8704f4b61e3653f7cb28120497799a55a5a9fd57))

## [1.61.2](https://github.com/Doist/todoist-cli/compare/v1.61.1...v1.61.2) (2026-05-06)

### Bug Fixes

* **deps:** update dependency marked to v18.0.3 ([#306](https://github.com/Doist/todoist-cli/issues/306)) ([63d75a3](https://github.com/Doist/todoist-cli/commit/63d75a340dedc308b291fe35e90f5273ae0f730f))

## [1.61.1](https://github.com/Doist/todoist-cli/compare/v1.61.0...v1.61.1) (2026-05-05)

### Bug Fixes

* **deps:** update dependency @napi-rs/keyring to v1.3.0 ([#309](https://github.com/Doist/todoist-cli/issues/309)) ([1c264eb](https://github.com/Doist/todoist-cli/commit/1c264eb5b97cdc59b9d9f00e106aad0d0fd63058))

## [1.61.0](https://github.com/Doist/todoist-cli/compare/v1.60.3...v1.61.0) (2026-05-05)

### Features

* **auth:** add `td auth token view` for script and agent use ([#311](https://github.com/Doist/todoist-cli/issues/311)) ([fa6d6b6](https://github.com/Doist/todoist-cli/commit/fa6d6b6f53c549d3ee92058aceccee4b299a86f2))

## [1.60.3](https://github.com/Doist/todoist-cli/compare/v1.60.2...v1.60.3) (2026-05-02)

### Bug Fixes

* **deps:** bump @doist/todoist-sdk to 10.1.1 ([#312](https://github.com/Doist/todoist-cli/issues/312)) ([308e961](https://github.com/Doist/todoist-cli/commit/308e96116014121ea0df3e70d641e54c91ace4e2))

## [1.60.2](https://github.com/Doist/todoist-cli/compare/v1.60.1...v1.60.2) (2026-05-02)

### Bug Fixes

* **hc:** resolve www.todoist.com marketing article URLs ([#310](https://github.com/Doist/todoist-cli/issues/310)) ([268d315](https://github.com/Doist/todoist-cli/commit/268d315e34b00b8e5768e7dc5c2033d30b02f157))

## [1.60.1](https://github.com/Doist/todoist-cli/compare/v1.60.0...v1.60.1) (2026-05-01)

### Bug Fixes

* honour HTTP_PROXY on the customFetch path ([#305](https://github.com/Doist/todoist-cli/issues/305)) ([e1fc71a](https://github.com/Doist/todoist-cli/commit/e1fc71abfc3c3ad16f1311363368adb06b06c8d7))

## [1.60.0](https://github.com/Doist/todoist-cli/compare/v1.59.0...v1.60.0) (2026-04-30)

### Features

* track cli usage in request headers ([#302](https://github.com/Doist/todoist-cli/issues/302)) ([5c692f8](https://github.com/Doist/todoist-cli/commit/5c692f864c1bb680d171aa30a63db2cbf117f575))

## [1.59.0](https://github.com/Doist/todoist-cli/compare/v1.58.0...v1.59.0) (2026-04-28)

### Features

* **user,config,doctor:** polish multi-user surface ([#301](https://github.com/Doist/todoist-cli/issues/301)) ([d36d4aa](https://github.com/Doist/todoist-cli/commit/d36d4aaf2c923a03a09a0dfb1d1c7d1e242e0458))

## [1.58.0](https://github.com/Doist/todoist-cli/compare/v1.57.0...v1.58.0) (2026-04-28)

### Features

* **auth:** support multiple authenticated Todoist accounts ([#300](https://github.com/Doist/todoist-cli/issues/300)) ([934ffcc](https://github.com/Doist/todoist-cli/commit/934ffccdc31c8627c2e82e2ef9db52ff0b838486))

## [1.57.0](https://github.com/Doist/todoist-cli/compare/v1.56.1...v1.57.0) (2026-04-23)

### Features

* **workspace:** add `td workspace use <ref>` to persist a default workspace ([#294](https://github.com/Doist/todoist-cli/issues/294)) ([579a4c8](https://github.com/Doist/todoist-cli/commit/579a4c8cb17009012ac7b9d28d76f6f3601c4cc2))

## [1.56.1](https://github.com/Doist/todoist-cli/compare/v1.56.0...v1.56.1) (2026-04-23)

### Bug Fixes

* **deps:** update dependency marked to v18.0.2 ([#292](https://github.com/Doist/todoist-cli/issues/292)) ([18de6b5](https://github.com/Doist/todoist-cli/commit/18de6b5d4fbd75dca4945c7067789e7ae58dfad0))

## [1.56.0](https://github.com/Doist/todoist-cli/compare/v1.55.0...v1.56.0) (2026-04-22)

### Features

* **task:** add --no-due flag to clear due date ([#289](https://github.com/Doist/todoist-cli/issues/289)) ([3570b9f](https://github.com/Doist/todoist-cli/commit/3570b9fa603095f2e1c78d50488d1b1be7d7ea73))

## [1.55.0](https://github.com/Doist/todoist-cli/compare/v1.54.1...v1.55.0) (2026-04-22)

### Features

* **comment:** steer agents away from downloading image attachments ([#288](https://github.com/Doist/todoist-cli/issues/288)) ([d0b16e3](https://github.com/Doist/todoist-cli/commit/d0b16e3ce601f54c86ac97662c60dde377fc161b))

## [1.54.1](https://github.com/Doist/todoist-cli/compare/v1.54.0...v1.54.1) (2026-04-22)

### Bug Fixes

* **deps:** update dependency marked to v18.0.1 ([#287](https://github.com/Doist/todoist-cli/issues/287)) ([8353768](https://github.com/Doist/todoist-cli/commit/8353768f8c16e29dfd986f686e92fbdc13b2295e))

## [1.54.0](https://github.com/Doist/todoist-cli/compare/v1.53.0...v1.54.0) (2026-04-22)

### Features

* **config:** add `td config view` to inspect the CLI config file ([#285](https://github.com/Doist/todoist-cli/issues/285)) ([9ab14ba](https://github.com/Doist/todoist-cli/commit/9ab14bace7ac7f5b6055885e309de8b32d54c6cc))

## [1.53.0](https://github.com/Doist/todoist-cli/compare/v1.52.0...v1.53.0) (2026-04-21)

### Features

* **apps:** add update subcommand with --add/--remove-oauth-redirect ([#283](https://github.com/Doist/todoist-cli/issues/283)) ([e22da38](https://github.com/Doist/todoist-cli/commit/e22da387f14688cd225b8ca7aef23bdc2986d3d5))

## [1.52.0](https://github.com/Doist/todoist-cli/compare/v1.51.0...v1.52.0) (2026-04-21)

### Features

* **hc:** persist a default Help Center locale via `hc locale --set-default` ([#284](https://github.com/Doist/todoist-cli/issues/284)) ([a4e9d6d](https://github.com/Doist/todoist-cli/commit/a4e9d6d45bc8e9ba19965751242d8f5932bf1726))

## [1.51.0](https://github.com/Doist/todoist-cli/compare/v1.50.0...v1.51.0) (2026-04-20)

### Features

* add folder command group ([#248](https://github.com/Doist/todoist-cli/issues/248)) ([4a17765](https://github.com/Doist/todoist-cli/commit/4a17765e15a45c370fac00810b1a6a7ebabfceb0))

## [1.50.0](https://github.com/Doist/todoist-cli/compare/v1.49.0...v1.50.0) (2026-04-20)

### Features

* Add Help Center CLI commands ([#279](https://github.com/Doist/todoist-cli/issues/279)) ([10d836f](https://github.com/Doist/todoist-cli/commit/10d836fa955e89e1c711338af3cce96cd71c67e5))

## [1.49.0](https://github.com/Doist/todoist-cli/compare/v1.48.0...v1.49.0) (2026-04-19)

### Features

* **skill:** add author/version metadata and keep in sync on release ([#275](https://github.com/Doist/todoist-cli/issues/275)) ([47b9626](https://github.com/Doist/todoist-cli/commit/47b962681d09212b9514cc23e45bcbf58123021f))

## [1.48.0](https://github.com/Doist/todoist-cli/compare/v1.47.0...v1.48.0) (2026-04-18)

### Features

* **apps:** enrich td apps view + surface client_id in list/view ([#267](https://github.com/Doist/todoist-cli/issues/267)) ([1a546f8](https://github.com/Doist/todoist-cli/commit/1a546f833de4c7cb9b747b1e3e6bd237fef477c1))

## [1.47.0](https://github.com/Doist/todoist-cli/compare/v1.46.0...v1.47.0) (2026-04-15)

### Features

* **auth:** replace per-scope flags with --additional-scopes ([#272](https://github.com/Doist/todoist-cli/issues/272)) ([9ae9a05](https://github.com/Doist/todoist-cli/commit/9ae9a0533dc9fbf9327315166b919dabbcd098b9))

## [1.46.0](https://github.com/Doist/todoist-cli/compare/v1.45.0...v1.46.0) (2026-04-13)

### Features

* **auth:** make backups:read opt-in and persist login flags ([#265](https://github.com/Doist/todoist-cli/issues/265)) ([ad4debf](https://github.com/Doist/todoist-cli/commit/ad4debfe028f8497daadef57302e37207f857f2c))

## [1.45.0](https://github.com/Doist/todoist-cli/compare/v1.44.0...v1.45.0) (2026-04-13)

### Features

* **apps:** add td auth login --app-management and td apps list/view ([#264](https://github.com/Doist/todoist-cli/issues/264)) ([9797094](https://github.com/Doist/todoist-cli/commit/97970949bd78b882e3e79ef0155115907f6cfe9b))

## [1.44.0](https://github.com/Doist/todoist-cli/compare/v1.43.0...v1.44.0) (2026-04-13)

### Features

* add td task quickadd subcommand with qa alias ([#262](https://github.com/Doist/todoist-cli/issues/262)) ([75a329a](https://github.com/Doist/todoist-cli/commit/75a329ae9255c7722e236e2913f718271f53458a))

## [1.43.0](https://github.com/Doist/todoist-cli/compare/v1.42.0...v1.43.0) (2026-04-12)

### Features

* add location reminder commands and single-reminder get ([#254](https://github.com/Doist/todoist-cli/issues/254)) ([cc807e9](https://github.com/Doist/todoist-cli/commit/cc807e952e37df1478a01e8cd6868df5b848048a))
* add workspace CRUD and reporting commands ([#255](https://github.com/Doist/todoist-cli/issues/255)) ([26ec672](https://github.com/Doist/todoist-cli/commit/26ec67215c84f68b1b86ebcb1368e38e7003c6de))

## [1.42.0](https://github.com/Doist/todoist-cli/compare/v1.41.0...v1.42.0) (2026-04-11)

### Features

* add backup list and download commands ([#253](https://github.com/Doist/todoist-cli/issues/253)) ([36de53a](https://github.com/Doist/todoist-cli/commit/36de53a491b874ca7e5b5f702b22d2b046d4ec54))
* add completed task search ([#252](https://github.com/Doist/todoist-cli/issues/252)) ([7023ce0](https://github.com/Doist/todoist-cli/commit/7023ce0b15ffe6ccb655f1e464ee23c9ef306630))

## [1.41.0](https://github.com/Doist/todoist-cli/compare/v1.40.0...v1.41.0) (2026-04-11)

### Features

* add label search, rename-shared, and remove-shared commands ([#251](https://github.com/Doist/todoist-cli/issues/251)) ([1c5da60](https://github.com/Doist/todoist-cli/commit/1c5da60893259a6e282e21921074c83989ea4f81))
* add project search, archived projects, and section search ([#250](https://github.com/Doist/todoist-cli/issues/250)) ([169b2d2](https://github.com/Doist/todoist-cli/commit/169b2d25ed6f56cf9875d47560ba3bbc3ab0a6b7))

## [1.40.0](https://github.com/Doist/todoist-cli/compare/v1.39.3...v1.40.0) (2026-04-09)

### Features

* prevent deletion of non-archived workspace projects ([#247](https://github.com/Doist/todoist-cli/issues/247)) ([21e7c84](https://github.com/Doist/todoist-cli/commit/21e7c8474aea4943fe128cd42ff82cec085811e2))

## [1.39.3](https://github.com/Doist/todoist-cli/compare/v1.39.2...v1.39.3) (2026-04-07)

### Bug Fixes

* try fallback ports when OAuth callback port is in use ([#237](https://github.com/Doist/todoist-cli/issues/237)) ([5115b62](https://github.com/Doist/todoist-cli/commit/5115b62536837264e6901e29b77f02a8af797ffd))

## [1.39.2](https://github.com/Doist/todoist-cli/compare/v1.39.1...v1.39.2) (2026-04-07)

### Bug Fixes

* restore doctor loading feedback ([#238](https://github.com/Doist/todoist-cli/issues/238)) ([281b04d](https://github.com/Doist/todoist-cli/commit/281b04da73ccc971827dc32e1ad86b1a332e50bf))

## [1.39.1](https://github.com/Doist/todoist-cli/compare/v1.39.0...v1.39.1) (2026-04-06)

### Bug Fixes

* **deps:** update dependency @doist/todoist-sdk to v8.1.0 ([#239](https://github.com/Doist/todoist-cli/issues/239)) ([877b4d0](https://github.com/Doist/todoist-cli/commit/877b4d0c9ef29894296a5fcaef103a9def42baa9))

## [1.39.0](https://github.com/Doist/todoist-cli/compare/v1.38.2...v1.39.0) (2026-04-06)

### Features

* add td doctor command ([#224](https://github.com/Doist/todoist-cli/issues/224)) ([9addffa](https://github.com/Doist/todoist-cli/commit/9addffa1d6b04732a6a543fe05206020d6abd8f8))

## [1.38.2](https://github.com/Doist/todoist-cli/compare/v1.38.1...v1.38.2) (2026-04-05)

### Bug Fixes

* migrate bare errors to CliError and wrap SDK errors consistently ([#233](https://github.com/Doist/todoist-cli/issues/233)) ([a12d362](https://github.com/Doist/todoist-cli/commit/a12d362e1ba794bb0b022ce7f2ffe4b13990755f))

## [1.38.1](https://github.com/Doist/todoist-cli/compare/v1.38.0...v1.38.1) (2026-04-05)

### Bug Fixes

* add state-checking guards for archive/unarchive/uncomplete ([#231](https://github.com/Doist/todoist-cli/issues/231)) ([57001f3](https://github.com/Doist/todoist-cli/commit/57001f36beeb03d4e60fc12ef3cca6ee236d52b9))

## [1.38.0](https://github.com/Doist/todoist-cli/compare/v1.37.1...v1.38.0) (2026-04-05)

### Features

* structured JSON errors, --quiet flag, and IDs in mutation output ([#225](https://github.com/Doist/todoist-cli/issues/225)) ([266d134](https://github.com/Doist/todoist-cli/commit/266d1346dcdbe0f624cf6e1c3cd494c8d111891a))

## [1.37.1](https://github.com/Doist/todoist-cli/compare/v1.37.0...v1.37.1) (2026-04-03)

### Bug Fixes

* trim Todoist CLI skill content ([#223](https://github.com/Doist/todoist-cli/issues/223)) ([4bb5434](https://github.com/Doist/todoist-cli/commit/4bb5434ec122300677ef163b7b2baf6cda60a4a9))

## [1.37.0](https://github.com/Doist/todoist-cli/compare/v1.36.1...v1.37.0) (2026-04-03)

### Features

* add --json flag to project collaborators, comment view, and workspace view ([#221](https://github.com/Doist/todoist-cli/issues/221)) ([3ffe08e](https://github.com/Doist/todoist-cli/commit/3ffe08e23ab8603a60e0e7ac3e605951a95edc4b))

## [1.36.1](https://github.com/Doist/todoist-cli/compare/v1.36.0...v1.36.1) (2026-04-02)

### Bug Fixes

* use numeric-aware comparison for prerelease version tags ([#217](https://github.com/Doist/todoist-cli/issues/217)) ([aec21eb](https://github.com/Doist/todoist-cli/commit/aec21eb1d0120e87d12db8cb7fc284f1f9b5cbc0))

## [1.36.0](https://github.com/Doist/todoist-cli/compare/v1.35.1...v1.36.0) (2026-04-02)

### Features

* allow switching between stable and pre-release update channels ([#215](https://github.com/Doist/todoist-cli/issues/215)) ([b0bec2e](https://github.com/Doist/todoist-cli/commit/b0bec2e64363898024be6d7e4c10b9d2fc616974))

## [1.35.1](https://github.com/Doist/todoist-cli/compare/v1.35.0...v1.35.1) (2026-04-01)

### Bug Fixes

* suppress credential manager warning on every command ([#212](https://github.com/Doist/todoist-cli/issues/212)) ([6038dbe](https://github.com/Doist/todoist-cli/commit/6038dbe2870423012a2abc8a299c3fbbffbfb519))

## [1.35.0](https://github.com/Doist/todoist-cli/compare/v1.34.1...v1.35.0) (2026-04-01)

### Features

* show workspace name after joining a project ([#211](https://github.com/Doist/todoist-cli/issues/211)) ([b5c0ea5](https://github.com/Doist/todoist-cli/commit/b5c0ea54fc8aa47ad3ab12992f17b071b8f55b07))

## [1.34.1](https://github.com/Doist/todoist-cli/compare/v1.34.0...v1.34.1) (2026-03-31)

### Bug Fixes

* rename @doist/todoist-api-typescript to @doist/todoist-sdk ([#210](https://github.com/Doist/todoist-cli/issues/210)) ([1b1f532](https://github.com/Doist/todoist-cli/commit/1b1f5324e7273accbcb760e6e204f70595e5343c))

## [1.34.0](https://github.com/Doist/todoist-cli/compare/v1.33.0...v1.34.0) (2026-03-31)

### Features

* add read-only OAuth mode for safe autonomous tool use ([#205](https://github.com/Doist/todoist-cli/issues/205)) ([446756b](https://github.com/Doist/todoist-cli/commit/446756b59f4a4060427afa0e55014bd3de35c857))

## [1.33.0](https://github.com/Doist/todoist-cli/compare/v1.32.0...v1.33.0) (2026-03-30)

### Features

* enhance reminder list with REST API and location reminders ([#199](https://github.com/Doist/todoist-cli/issues/199)) ([73ecbfa](https://github.com/Doist/todoist-cli/commit/73ecbfa44efd482af93b034337d055e391b15c62))

## [1.32.0](https://github.com/Doist/todoist-cli/compare/v1.31.1...v1.32.0) (2026-03-30)

### Features

* add template commands for export, import, and project creation ([#198](https://github.com/Doist/todoist-cli/issues/198)) ([bb7ea06](https://github.com/Doist/todoist-cli/commit/bb7ea06b7564aa4e04810674708377e834e84895))

## [1.31.1](https://github.com/Doist/todoist-cli/compare/v1.31.0...v1.31.1) (2026-03-29)

### Bug Fixes

* changelog parsing skips latest version entry ([#197](https://github.com/Doist/todoist-cli/issues/197)) ([643bc6f](https://github.com/Doist/todoist-cli/commit/643bc6f4d8251b9b5ce4964d2edeac3d9757a4b2))

## [1.31.0](https://github.com/Doist/todoist-cli/compare/v1.30.0...v1.31.0) (2026-03-29)

### Features

* add project and workspace insights commands ([#194](https://github.com/Doist/todoist-cli/issues/194)) ([590aff3](https://github.com/Doist/todoist-cli/commit/590aff3dfd4ed760d4b12f391b17a3b67b6fffbe))

## [1.30.0](https://github.com/Doist/todoist-cli/compare/v1.29.5...v1.30.0) (2026-03-29)

### Features

* add section archive/unarchive and project extras commands ([#192](https://github.com/Doist/todoist-cli/issues/192)) ([f0cb78a](https://github.com/Doist/todoist-cli/commit/f0cb78a20dc959a2e029f40c146de32f763422f9))

## [1.29.5](https://github.com/Doist/todoist-cli/compare/v1.29.4...v1.29.5) (2026-03-29)

### Bug Fixes

* add prepublishOnly script for release safety ([#191](https://github.com/Doist/todoist-cli/issues/191)) ([7c8533c](https://github.com/Doist/todoist-cli/commit/7c8533c1b49e4b2dd2a8fe2e8bbfad3517dea3ed))

## [1.29.4](https://github.com/Doist/todoist-cli/compare/v1.29.3...v1.29.4) (2026-03-29)

### Bug Fixes

* use Node 22 for release workflow ([#190](https://github.com/Doist/todoist-cli/issues/190)) ([00e4c00](https://github.com/Doist/todoist-cli/commit/00e4c0097c4e48758fd9a45019e453acd3b4b47d))

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.29.3](https://github.com/Doist/todoist-cli/compare/v1.29.2...v1.29.3) (2026-03-26)


### Bug Fixes

* address skills.sh Snyk security audit findings ([#183](https://github.com/Doist/todoist-cli/issues/183)) ([353a3df](https://github.com/Doist/todoist-cli/commit/353a3df4378eddb7db6eb010d47c70b902cf2f67))
* upgrade Todoist SDK for proxy env var support ([#185](https://github.com/Doist/todoist-cli/issues/185)) ([d128fb9](https://github.com/Doist/todoist-cli/commit/d128fb9baaef8791bcd325ba00730ec5f958cc50))

## [1.29.2](https://github.com/Doist/todoist-cli/compare/v1.29.1...v1.29.2) (2026-03-25)


### Bug Fixes

* use JSON.stringify for robust YAML description escaping ([#180](https://github.com/Doist/todoist-cli/issues/180)) ([1d24b4c](https://github.com/Doist/todoist-cli/commit/1d24b4ce18f8e8015e87b90518b1a307e6a03ea7))

## [1.29.1](https://github.com/Doist/todoist-cli/compare/v1.29.0...v1.29.1) (2026-03-25)


### Bug Fixes

* use cross-platform postinstall script ([#178](https://github.com/Doist/todoist-cli/issues/178)) ([ba03109](https://github.com/Doist/todoist-cli/commit/ba031091cad26ca4ace2a291ce27e1996fa02bc6))

## [1.29.0](https://github.com/Doist/todoist-cli/compare/v1.28.0...v1.29.0) (2026-03-25)


### Features

* add new agent skills ([#176](https://github.com/Doist/todoist-cli/issues/176)) ([69be82c](https://github.com/Doist/todoist-cli/commit/69be82cb4b9be517ef22f810d2a636c1f9a44a1c))

## [1.28.0](https://github.com/Doist/todoist-cli/compare/v1.27.0...v1.28.0) (2026-03-21)


### Features

* add changelog command and post-update hint ([#171](https://github.com/Doist/todoist-cli/issues/171)) ([c5aa3c2](https://github.com/Doist/todoist-cli/commit/c5aa3c2ec92ee97a503c38f69b141730aab6d387))

## [1.27.0](https://github.com/Doist/todoist-cli/compare/v1.26.0...v1.27.0) (2026-03-19)


### Features

* **attachment:** add `td attachment view` command ([#168](https://github.com/Doist/todoist-cli/issues/168)) ([15ef686](https://github.com/Doist/todoist-cli/commit/15ef686ca7ed4e348e1025cb11607747031a3090))

## [1.26.0](https://github.com/Doist/todoist-cli/compare/v1.25.1...v1.26.0) (2026-03-17)


### Features

* **activity:** remove --all flag to prevent unbounded fetches ([#165](https://github.com/Doist/todoist-cli/issues/165)) ([2342e1c](https://github.com/Doist/todoist-cli/commit/2342e1ce6940061cf1c521b54b10247f3ad02622))


### Bug Fixes

* **deps:** update dependency @doist/todoist-api-typescript to v7.1.1 ([#167](https://github.com/Doist/todoist-cli/issues/167)) ([e3831c0](https://github.com/Doist/todoist-cli/commit/e3831c0e166d0b27019e0d8b91db88d360dc0b6c))

## [1.25.1](https://github.com/Doist/todoist-cli/compare/v1.25.0...v1.25.1) (2026-03-17)


### Bug Fixes

* align skill name with install directory ([#158](https://github.com/Doist/todoist-cli/issues/158)) ([5cffb20](https://github.com/Doist/todoist-cli/commit/5cffb2051d7e4943b167bb06c634118e5fc9083c))

## [1.25.0](https://github.com/Doist/todoist-cli/compare/v1.24.1...v1.25.0) (2026-03-15)


### Features

* add task reschedule command ([#151](https://github.com/Doist/todoist-cli/issues/151)) ([6ac1d69](https://github.com/Doist/todoist-cli/commit/6ac1d6975b06fbe55690d35e7e995852f2d24cf6))

## [1.24.1](https://github.com/Doist/todoist-cli/compare/v1.24.0...v1.24.1) (2026-03-15)


### Bug Fixes

* show all subcommands in help for filter, label, and project ([#149](https://github.com/Doist/todoist-cli/issues/149)) ([f72bf1c](https://github.com/Doist/todoist-cli/commit/f72bf1c0bd23a53d79063be7aa35464854e49aae))

## [1.24.0](https://github.com/Doist/todoist-cli/compare/v1.23.0...v1.24.0) (2026-03-14)


### Features

* add --json support to mutating commands ([#147](https://github.com/Doist/todoist-cli/issues/147)) ([7a8d116](https://github.com/Doist/todoist-cli/commit/7a8d11624f09deb8e8974d530c4a92ab6d18f907))
* add --stdin flag to comment add, task add, and task update ([#145](https://github.com/Doist/todoist-cli/issues/145)) ([149d560](https://github.com/Doist/todoist-cli/commit/149d560542e0691edfcb4742f454d1992a2a5bc8))

## [1.23.0](https://github.com/Doist/todoist-cli/compare/v1.22.1...v1.23.0) (2026-03-13)


### Features

* **task:** add --order flag to task add and update ([#143](https://github.com/Doist/todoist-cli/issues/143)) ([51e6428](https://github.com/Doist/todoist-cli/commit/51e6428ff24dd57d16d34a57d661d21bf56df58c))
* **task:** add --uncompletable/--completable flags to task add and update ([#142](https://github.com/Doist/todoist-cli/issues/142)) ([545c931](https://github.com/Doist/todoist-cli/commit/545c9315bd24d262e8713801fb32873ff1bafbfd))


### Bug Fixes

* **deps:** update dependency @doist/todoist-api-typescript to v6.10.0 ([#127](https://github.com/Doist/todoist-cli/issues/127)) ([b537201](https://github.com/Doist/todoist-cli/commit/b53720185535172490018e6019ddab04d093f4e1))
* **deps:** update dependency @doist/todoist-api-typescript to v7.0.0 ([#134](https://github.com/Doist/todoist-cli/issues/134)) ([9ac38c1](https://github.com/Doist/todoist-cli/commit/9ac38c1e762be7c883b3ec574abf67488856f259))
* **deps:** update dependency commander to v14.0.3 ([#131](https://github.com/Doist/todoist-cli/issues/131)) ([75b23f8](https://github.com/Doist/todoist-cli/commit/75b23f8b6a798828be2377136112f7f70de4dba8))
* **deps:** update dependency yocto-spinner to v1.1.0 ([#136](https://github.com/Doist/todoist-cli/issues/136)) ([b77f479](https://github.com/Doist/todoist-cli/commit/b77f4793d4612c90fbc86baf83be28a28e08d268))

## [1.22.1](https://github.com/Doist/todoist-cli/compare/v1.22.0...v1.22.1) (2026-03-11)


### Bug Fixes

* address PR [#121](https://github.com/Doist/todoist-cli/issues/121) review feedback for auth status --json ([#123](https://github.com/Doist/todoist-cli/issues/123)) ([7de6e08](https://github.com/Doist/todoist-cli/commit/7de6e081652f82b319ccb40dc753375ee2afeb74))

## [1.22.0](https://github.com/Doist/todoist-cli/compare/v1.21.0...v1.22.0) (2026-03-11)


### Features

* **activity:** add markdown output mode for activity logs ([#85](https://github.com/Doist/todoist-cli/issues/85)) ([fb55786](https://github.com/Doist/todoist-cli/commit/fb55786b6b5eabe8d93d60fe2baeba5a5332b69a))
* add --json output to auth status command ([#121](https://github.com/Doist/todoist-cli/issues/121)) ([7a0e437](https://github.com/Doist/todoist-cli/commit/7a0e437671e650d58be177a8a96d0a41432bbc8a))
* store auth tokens in OS credential storage ([#120](https://github.com/Doist/todoist-cli/issues/120)) ([efafcfe](https://github.com/Doist/todoist-cli/commit/efafcfef6857fd9c042172fe46acdc71f9c9bfb3))


### Bug Fixes

* address PR [#112](https://github.com/Doist/todoist-cli/issues/112) review feedback ([#115](https://github.com/Doist/todoist-cli/issues/115)) ([6e5a0ff](https://github.com/Doist/todoist-cli/commit/6e5a0ffb746797ced326f17af626ad6b7eebf8a7))


### Performance Improvements

* reduce CLI startup cost by deferring markdown loads and unnecessary project fetches ([#118](https://github.com/Doist/todoist-cli/issues/118)) ([fa9a660](https://github.com/Doist/todoist-cli/commit/fa9a660028a790b6641157868e112075491e9c43))

## [1.21.0](https://github.com/Doist/todoist-cli/compare/v1.20.0...v1.21.0) (2026-03-05)


### Features

* add assignee display to completed tasks command ([#112](https://github.com/Doist/todoist-cli/issues/112)) ([863fe8b](https://github.com/Doist/todoist-cli/commit/863fe8b3f42b8528d2302ba69db7992a3ed70484))

## [1.20.0](https://github.com/Doist/todoist-cli/compare/v1.19.0...v1.20.0) (2026-02-25)


### Features

* suppress package manager output during update ([#104](https://github.com/Doist/todoist-cli/issues/104)) ([06030b8](https://github.com/Doist/todoist-cli/commit/06030b80917875228ead96973edc6a7782143329))

## [1.19.0](https://github.com/Doist/todoist-cli/compare/v1.18.0...v1.19.0) (2026-02-25)


### Features

* replace OAuth page logo with td-cli icon ([#102](https://github.com/Doist/todoist-cli/issues/102)) ([61f0975](https://github.com/Doist/todoist-cli/commit/61f09753611a92695e25a5c19acf6bbed4a79505))

## [1.18.0](https://github.com/Doist/todoist-cli/compare/v1.17.0...v1.18.0) (2026-02-21)


### Features

* add --accessible flag for screen reader and color-blind users ([#95](https://github.com/Doist/todoist-cli/issues/95)) ([d1cd90d](https://github.com/Doist/todoist-cli/commit/d1cd90d824c8c5a01f75fce3433a35c456ea3262))
* add Gemini CLI skill ([#96](https://github.com/Doist/todoist-cli/issues/96)) ([ad85fe3](https://github.com/Doist/todoist-cli/commit/ad85fe31ed1b576bc1d793badf356033bb28d899))


### Bug Fixes

* use pnpm add instead of pnpm install for global updates ([#92](https://github.com/Doist/todoist-cli/issues/92)) ([eacbbb7](https://github.com/Doist/todoist-cli/commit/eacbbb7bce9c47f98661309c7c77d8cf4c4b2e04))

## [1.17.0](https://github.com/Doist/todoist-cli/compare/v1.16.0...v1.17.0) (2026-02-20)


### Features

* add `td update` self-update command ([#88](https://github.com/Doist/todoist-cli/issues/88)) ([3f9fe80](https://github.com/Doist/todoist-cli/commit/3f9fe80743b195874b437c795ffc38989c832c9e))

## [1.16.0](https://github.com/Doist/todoist-cli/compare/v1.15.0...v1.16.0) (2026-02-18)


### Features

* add `td project move` command ([#72](https://github.com/Doist/todoist-cli/issues/72)) ([f71206d](https://github.com/Doist/todoist-cli/commit/f71206d0bb412f360ef7f0728ec14bc69a5ea11d))
* **view:** improve URL routing passthrough and lazy loading ([#79](https://github.com/Doist/todoist-cli/issues/79)) ([aff25df](https://github.com/Doist/todoist-cli/commit/aff25df1badc536ccf283881bdc4117f71a6f1fb))

## [1.15.0](https://github.com/Doist/todoist-cli/compare/v1.14.0...v1.15.0) (2026-02-17)


### Features

* auto-update agent skills on npm package update ([#76](https://github.com/Doist/todoist-cli/issues/76)) ([cb12178](https://github.com/Doist/todoist-cli/commit/cb1217856e9b45769fee9fb7df016f192c6b0604))

## [1.14.0](https://github.com/Doist/todoist-cli/compare/v1.13.0...v1.14.0) (2026-02-17)


### Features

* accept Todoist web app task and project URLs as CLI parameters ([#64](https://github.com/Doist/todoist-cli/issues/64)) ([4c637c1](https://github.com/Doist/todoist-cli/commit/4c637c1cc0da85c84020ba3461803596ef0a4943))
* enhance Todoist URL support for labels, filters, and add view router ([#69](https://github.com/Doist/todoist-cli/issues/69)) ([109ab08](https://github.com/Doist/todoist-cli/commit/109ab0858638ec27b066080d60d5d353db7679da))

## [1.13.0](https://github.com/Doist/todoist-cli/compare/v1.12.0...v1.13.0) (2026-02-16)


### Features

* shell completion support (bash, zsh, fish) ([#66](https://github.com/Doist/todoist-cli/issues/66)) ([994e603](https://github.com/Doist/todoist-cli/commit/994e60386f1b467ffc0440f84b212aa17db87b87))

## [1.12.0](https://github.com/Doist/todoist-cli/compare/v1.11.0...v1.12.0) (2026-02-13)


### Features

* add verbose/trace output for API latency debugging (-v to -vvvv) ([#56](https://github.com/Doist/todoist-cli/issues/56)) ([8d43e99](https://github.com/Doist/todoist-cli/commit/8d43e9913de2add12345ab34fdd98053669cf3d0))
* lenient CLI ergonomics (raw IDs, implicit view, flag aliases) ([#60](https://github.com/Doist/todoist-cli/issues/60)) ([46236b3](https://github.com/Doist/todoist-cli/commit/46236b3290569fbc9bba2d92ab4569ba13d8c87e))


### Performance Improvements

* lazy-load commands and show early spinner for instant feedback ([#65](https://github.com/Doist/todoist-cli/issues/65)) ([9a9b79a](https://github.com/Doist/todoist-cli/commit/9a9b79a8f08dd20baba1c66385a1c9fbf8bc8899))

## [1.11.0](https://github.com/Doist/todoist-cli/compare/v1.10.0...v1.11.0) (2026-02-11)


### Features

* positional content arg for `td task add` ([#55](https://github.com/Doist/todoist-cli/issues/55)) ([3f94899](https://github.com/Doist/todoist-cli/commit/3f9489984ce8e7e2f2e461dcfb50fff737613811))


### Performance Improvements

* server-side assignee scoping and parallel project fetching in today/upcoming ([#59](https://github.com/Doist/todoist-cli/issues/59)) ([94a24b0](https://github.com/Doist/todoist-cli/commit/94a24b08a7c8de127417228bb5a17f5f74f63dc4))

## [1.10.0](https://github.com/Doist/todoist-cli/compare/v1.9.0...v1.10.0) (2026-02-10)


### Features

* auto-retry id-like task refs as direct ID lookups ([#53](https://github.com/Doist/todoist-cli/issues/53)) ([bcdb7f3](https://github.com/Doist/todoist-cli/commit/bcdb7f3772f603a7a99f1f0577012ad835ee46e2))


### Bug Fixes

* use server-side API calls for task list (parent id) and task ref (name search) resolution ([#52](https://github.com/Doist/todoist-cli/issues/52)) ([a2f7776](https://github.com/Doist/todoist-cli/commit/a2f777685c6120e95a84ce8491913513a9bb6d77))

## [1.9.0](https://github.com/Doist/todoist-cli/compare/v1.8.1...v1.9.0) (2026-02-09)


### Features

* redesign OAuth success and error pages ([#47](https://github.com/Doist/todoist-cli/issues/47)) ([08c463a](https://github.com/Doist/todoist-cli/commit/08c463a5a6e34cebfad71f6aa737a6461825553a))


### Bug Fixes

* clarify id: prefix requirement in error messages ([#49](https://github.com/Doist/todoist-cli/issues/49)) ([317a20a](https://github.com/Doist/todoist-cli/commit/317a20a92c29fb03339efc5135b9c1cd4109649e))
* normalize dates to UTC midnight for timezone-independent comparisons ([#50](https://github.com/Doist/todoist-cli/issues/50)) ([4d29ef7](https://github.com/Doist/todoist-cli/commit/4d29ef7800f6866cbba255a6919e378b40773ba7))

## [1.8.1](https://github.com/Doist/todoist-cli/compare/v1.8.0...v1.8.1) (2026-02-06)


### Bug Fixes

* add loading spinner to settings view ([#44](https://github.com/Doist/todoist-cli/issues/44)) ([9829519](https://github.com/Doist/todoist-cli/commit/9829519e677df5916609064d1f990d4bccc9c627))

## [1.8.0](https://github.com/Doist/todoist-cli/compare/v1.7.0...v1.8.0) (2026-02-06)


### Features

* resolve entity names in settings view start page ([#43](https://github.com/Doist/todoist-cli/issues/43)) ([b87e034](https://github.com/Doist/todoist-cli/commit/b87e0346cfb8b37cd8f0a962fa4fc38299b4e46a))


### Bug Fixes

* add all missing commands to agent skill and add skill update command ([#42](https://github.com/Doist/todoist-cli/issues/42)) ([c824675](https://github.com/Doist/todoist-cli/commit/c8246750cc16014896c39a3eb56620b66a0b32c0))
* use server-side filtering for task list commands ([#39](https://github.com/Doist/todoist-cli/issues/39)) ([abd2993](https://github.com/Doist/todoist-cli/commit/abd29934d1a2b31cc144585147d45fae974c3f54))

## [1.7.0](https://github.com/Doist/todoist-cli/compare/v1.6.1...v1.7.0) (2026-02-03)


### Features

* expose workspaceId in project JSON output ([#37](https://github.com/Doist/todoist-cli/issues/37)) ([a833dba](https://github.com/Doist/todoist-cli/commit/a833dba64df417468b3526ea07f9ffa84cf8a992))

## [1.6.1](https://github.com/Doist/todoist-cli/compare/v1.6.0...v1.6.1) (2026-02-02)


### Bug Fixes

* use server-side filtering for today command ([#34](https://github.com/Doist/todoist-cli/issues/34)) ([d9430aa](https://github.com/Doist/todoist-cli/commit/d9430aab1fe407a988ae9a96db5d010af621937f))
* use server-side filtering for upcoming command and fix date formatting ([#35](https://github.com/Doist/todoist-cli/issues/35)) ([9f5c98e](https://github.com/Doist/todoist-cli/commit/9f5c98e613a59d49eafb839f52dfb97d9ed9c3ef))

## [1.6.0](https://github.com/Doist/todoist-cli/compare/v1.5.0...v1.6.0) (2026-01-29)


### Features

* add --progress-jsonl flag for machine-readable progress reporting ([#32](https://github.com/Doist/todoist-cli/issues/32)) ([d89adc5](https://github.com/Doist/todoist-cli/commit/d89adc5f9546167b8c7cf8783cab2be275e66f8e))


### Bug Fixes

* resolve td today missing tasks with specific times ([#30](https://github.com/Doist/todoist-cli/issues/30)) ([06debf4](https://github.com/Doist/todoist-cli/commit/06debf47f3042a403cc78f1bfafad0905347e7a2))

## [1.5.0](https://github.com/Doist/todoist-cli/compare/v1.4.0...v1.5.0) (2026-01-25)


### Features

* add hidden interactive prompt for auth token input ([#25](https://github.com/Doist/todoist-cli/issues/25)) ([aff75a6](https://github.com/Doist/todoist-cli/commit/aff75a6cf51b7dcac137adecb87d095a2a34bbaf))


### Bug Fixes

* migrate sync API from v9 to v1 ([#23](https://github.com/Doist/todoist-cli/issues/23)) ([74fb4bf](https://github.com/Doist/todoist-cli/commit/74fb4bf6b78470276a18947fd61b4d23698be254))

## [1.4.0](https://github.com/Doist/todoist-cli/compare/v1.3.0...v1.4.0) (2026-01-23)


### Features

* add codex and cursor agent skill support ([#20](https://github.com/Doist/todoist-cli/issues/20)) ([6420afa](https://github.com/Doist/todoist-cli/commit/6420afa5f51cf987802dd6ad15da1bff3214a257))

## [1.3.0](https://github.com/Doist/todoist-cli/compare/v1.2.0...v1.3.0) (2026-01-23)


### Features

* add skill install command for coding agent integrations ([#16](https://github.com/Doist/todoist-cli/issues/16)) ([5c544c0](https://github.com/Doist/todoist-cli/commit/5c544c011178a390fadca82d1faf58c375bb8855))


### Bug Fixes

* add UTF-8 charset to OAuth callback HTML responses ([#17](https://github.com/Doist/todoist-cli/issues/17)) ([488fe4b](https://github.com/Doist/todoist-cli/commit/488fe4b2f91de52c0669fb4f42a1b16b888e57b2))
* prevent task creation in archived projects ([#19](https://github.com/Doist/todoist-cli/issues/19)) ([838cdf5](https://github.com/Doist/todoist-cli/commit/838cdf5dbb27181c1763ff3a1d89581a0dea1daa))

## [1.2.0](https://github.com/Doist/todoist-cli/compare/v1.1.2...v1.2.0) (2026-01-19)


### Features

* restore provenance publishing after initial publication ([#14](https://github.com/Doist/todoist-cli/issues/14)) ([8afde59](https://github.com/Doist/todoist-cli/commit/8afde593a2584b452c4e55a823e4834d1e08323b))

## [1.1.2](https://github.com/Doist/todoist-cli/compare/v1.1.1...v1.1.2) (2026-01-19)


### Bug Fixes

* use NPM_TOKEN for initial package publication ([#12](https://github.com/Doist/todoist-cli/issues/12)) ([75cf675](https://github.com/Doist/todoist-cli/commit/75cf6750067ef0227b7f92e658eaee57e95ec8d5))

## [1.1.1](https://github.com/Doist/todoist-cli/compare/v1.1.0...v1.1.1) (2026-01-16)


### Bug Fixes

* exclude CHANGELOG.md from Prettier formatting ([c989d18](https://github.com/Doist/todoist-cli/commit/c989d18f4e62b76df68b3e3c82e127635e10055b))

## [1.1.0](https://github.com/Doist/todoist-cli/compare/v1.0.0...v1.1.0) (2026-01-16)


### Features

* Add Biome linting, upgrade to Node 20, and improve CI/CD pipeline ([#9](https://github.com/Doist/todoist-cli/issues/9)) ([5dc98a5](https://github.com/Doist/todoist-cli/commit/5dc98a5c8f750b16ce9c23df546abee14ce473ec))

## 1.0.0 (2026-01-16)

### Features

- add loading animations with global API proxy integration ([#6](https://github.com/Doist/todoist-cli/issues/6)) ([f8f5db0](https://github.com/Doist/todoist-cli/commit/f8f5db0df5adf1a0d1624ebadb2a9ea6fa422bee))
- add release-please automation with npm publishing ([#7](https://github.com/Doist/todoist-cli/issues/7)) ([4e3f2c5](https://github.com/Doist/todoist-cli/commit/4e3f2c55d33a1268563fed200c0a3bb504b133e5))

### Bug Fixes

- ensure OAuth server cleanup on error before callback resolves ([#5](https://github.com/Doist/todoist-cli/issues/5)) ([ac38547](https://github.com/Doist/todoist-cli/commit/ac38547223710d0708bd8bc440b93dae596307f7))

## [Unreleased]

### Features

- Add comprehensive CLI commands for Todoist task management
- OAuth authentication with PKCE flow
- JSON/NDJSON output formats for AI/LLM integration
- Loading animations with global API proxy support
- Notification management commands

### Bug Fixes

- Ensure OAuth server cleanup on error before callback resolves

### Code Refactoring

- Split api.ts into modular api/ directory structure
- Refactor login command to auth with status/logout subcommands

## [0.1.0] - 2024-XX-XX

Initial release of the Todoist CLI.
