# Slack Water

A seeded tide scene drawn by on-chain JavaScript: a moon in one of five phases, five to nine wave bands, and a strandline of debris on the sand. Each token's mint-time seed picks the palette, moon, swell, band count and wrack density. The picture is deterministic at first frame and then drifts slowly.

Built with [ABX](https://docs.abx.io). The whole program (`art.js`, about 8 KB, no dependencies) is stored on-chain in one chunk on an ABX `SeriesCode` ERC-721 contract. `tokenURI` and `animation_url` are assembled on-chain by the canonical ABX renderer and generator, so the live document needs no server.

## Files

| File | Purpose |
| --- | --- |
| `art.js` | The artwork. Reads `abx.tokenData.seed`, reports traits with `abx.traits()`, signals the first frame with `abx.done()`. |
| `package.json` | Pins `@artblocks/abx-cli`. |

## Reproduce

Requires Node.js 22.13 or newer.

```bash
npm install
npx abx preview --script art.js
npx abx preview --script art.js --shoot ./frames --count 6
npx abx preview --script art.js --check --json
```

`preview` serves a local studio at `http://localhost:8788`. `--shoot` writes PNG stills and `traits.json`. `--check` renders each seed in three fresh browser contexts and compares pixels and traits.

To deploy your own copy (Base Sepolia by default; set `ABX_CHAIN=base` for mainnet):

```bash
npx abx auth login
npx abx deploy-code --script art.js --name "Slack Water" --symbol SLACK \
  --description "A seeded tide scene: moon phase, wave bands and strandline debris, drawn by on-chain JavaScript." \
  --license "CC BY-NC 4.0" --max 16 --mint-count 1 --onchain-uri --embedded --dry-run --json
```

Drop `--dry-run --json` to send. Then register the contract with the hosted resolver for a public live view:

```bash
npx abx add <address> --remote abx --from-block <deploy block>
npx abx view-url <address> --token 0 --remote abx --json
npx abx verify <address>
```

## Traits

| Trait | Values |
| --- | --- |
| Palette | Dawn, Noon, Dusk, Storm, Night |
| Moon | New, Crescent, Quarter, Gibbous, Full |
| Swell | Calm, Rolling, Heavy |
| Bands | 5 to 9 |
| Wrack | Sparse, Scattered, Dense |

Traits are reported by the script at render time. This deployment uses the fully on-chain URI lane with no attributes renderer, so they do not appear in marketplace metadata, and the marketplace thumbnail is the ABX placeholder. The live view is the work.

## License and third-party material

Artwork and code: CC BY-NC 4.0. No templates or third-party assets. The PRNG in `art.js` is the public-domain sfc32 algorithm.

## Deployments

| Network | Chain ID | Contract | Token | Live view |
| --- | ---: | --- | --- | --- |
| Base | 8453 | [`0xfA4624a21a3D5399038E20169b9D8B8b6Ec43623`](https://basescan.org/address/0xfA4624a21a3D5399038E20169b9D8B8b6Ec43623) | 0 | https://t-fgdkbyoj2tltzxt7reqq7mpehc4csqb3r3gg4bmyzt5kaw2sudbq.abxcontent.app/ |
| Base Sepolia (rehearsal) | 84532 | [`0x3B027Bb95db560De85DDdfcCDF323DcB7c2871AC`](https://sepolia.basescan.org/address/0x3B027Bb95db560De85DDdfcCDF323DcB7c2871AC) | 0 | https://t-ngc4lie6doipfcpnyiei73vq2ozishvuyxj4ay2uz7v62vjx4roq.abxcontent.app/ |

Built with `@artblocks/abx-cli` 0.12.2.
