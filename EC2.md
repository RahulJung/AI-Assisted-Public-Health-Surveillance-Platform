# EC2 deployment guide

Use a fresh checkout at `~/surveillance` on a Linux host with Docker Engine and Compose. Keep the EC2 configuration separate from any existing deployment. Run from the repository root.

```sh
cp -n compose.ec2.yaml compose.yaml
docker compose -f compose.yaml config -q
COMPOSE_PARALLEL_LIMIT=1 docker compose -f compose.yaml build
docker compose -f compose.yaml up -d
curl -fsS http://127.0.0.1:3000/service/health
```

The static Next.js export is served by Nginx. Browser requests use /service and reach an internal FastAPI service. SQLite and Chroma persist in ./data. The EC2 build omits optional transformer weights and uses local hash embeddings. The supplied development PostgreSQL stack is separate.

The base configuration binds to loopback and needs no paid API key. Use an SSH tunnel for private access. Before enabling public access, configure a gateway, TLS and access controls. Use only public or synthetic inputs. Keep credentials, generated overrides and dataset caches out of Git and images.

The [shared gateway and optional RAG controls](https://github.com/RahulJung/HL7-Intelligence-Pipeline/blob/v1.1.0/EC2.md) support both companion apps on one host. They require both checkouts. After enabling overrides, run `docker compose` without `-f` to load both compose.yaml and compose.override.yaml. Requests are limited across visitors. A provider account may still incur charges.

### Public HL7 validation

Use the [shared gateway configuration with HL7 validation](https://github.com/RahulJung/HL7-Intelligence-Pipeline/blob/83ff30e/deploy/gateway.conf) or a later version retaining the same route. The older v1.1.0 gateway blocks validation on port 8081. The exact path `/service/api/hl7/parse` accepts POST requests up to 16 KiB under the shared demo rate limit. The public gateway keeps dataset regeneration restricted. Browser-generated samples can still be validated by the server.

Use synthetic data only on the public HTTP demo. Open `/hl7-processing` and click **Validate message**. A complete sample should display **Server validation · Passed**. To test missing-field checks from the EC2 host, run the following command and expect HTTP 200 with `validation_status` set to `review`.

```sh
curl -fsS http://127.0.0.1:8081/service/api/hl7/parse \
  -H 'Content-Type: application/json' -d '{"raw_message":"MSH|"}'
```
