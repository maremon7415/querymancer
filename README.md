<div align="center">
  <img src="src-tauri/icons/128x128.png" alt="" width="96" height="96" />
  <h1>Querymancer</h1>
  <p>A free, open-source database manager for Linux and Windows.<br />One app for your SQL, document and key-value databases, with nothing locked behind a paid plan.</p>
  <img src=".github/images/query.png" alt="Querymancer in its dark theme: a SQL query, its result table and the database tree" width="860" />
</div>

Querymancer is a fork of [DBX](https://github.com/t8y2/dbx). The database engine work is DBX's; the look, the home screen, the name and
the packages are ours. [FORK.md](FORK.md) lists every difference.

## Where it stands

This is an early release, so keep a backup before you change important data.

| | |
| --- | --- |
| Linux | Works on Arch Linux, where we use it. The .deb, .rpm and AppImage carry the same program, but have had little testing on other systems. |
| Windows 10 and 11, 64-bit | The installer is built, but nobody has run it on a real Windows computer yet. Please tell us how it goes. |
| macOS | No build yet. |
| Tried by us | PostgreSQL, MySQL, SQLite, MongoDB, Redis |
| Everything else | Comes from DBX and should work, but we have not tried it. |

## What it does

- **Browse and edit:** tables with inline editing, filters, sorting and a preview of the SQL before it is saved.
- **Write SQL:** autocomplete that knows your tables, formatting, several tabs, history and saved queries.
- **Look after a schema:** edit tables, indexes and keys, compare two databases, draw ER diagrams, read query plans.
- **Move data:** import CSV and Excel, export CSV, JSON, Markdown, Excel or SQL, copy between databases, back up and restore.
- **More than SQL:** a document editor for MongoDB, a key browser for Redis, and consoles for Kafka, RabbitMQ, MQTT and others.
- **Stay safe:** SSH tunnels, encrypted passwords, and a red window frame with an extra question on connections you mark as production.
- **Ask an AI, if you want to:** connect your own OpenAI, Claude or local model. It is off until you set it up.

It also opens connections saved by DBeaver, Navicat and other tools: choose **Import from another app** on the home screen.

<p align="center">
  <img src=".github/images/home.png" alt="The home screen: paste a connection URL or pick a database engine" width="425" />
  <img src=".github/images/table.png" alt="A table opened for editing in the light theme" width="425" />
</p>

<details>
<summary>Supported databases: 89 engines</summary>

- **SQL:** MySQL, PostgreSQL, SQL Server, Oracle, MariaDB, Firebird, CockroachDB, DB2, Informix, Cloud Spanner, IRIS, InterSystems Caché, Dolt
- **Small and embedded:** SQLite, RQLite, Turso, Cloudflare D1, DuckDB, Microsoft Access, H2
- **Analytics:** Apache Cloudberry, ClickHouse, Databend, Databricks SQL, SAP HANA, Teradata, Vertica, Exasol, Doris, SelectDB, StarRocks, Redshift, Snowflake, Trino, PrestoSQL, Hive, Apache Kyuubi, Apache Impala, Apache Spark, Dremio, BigQuery, Kylin, Apache Ignite
- **Document and key-value:** Redis, Valkey, MongoDB, Amazon DynamoDB, Elasticsearch, Easysearch, Apache Solr, Apache CouchDB, Meilisearch, Apache HBase, Manticore Search, Cassandra
- **Graph and vector:** Qdrant, Milvus, Weaviate, ChromaDB, Neo4j, NebulaGraph
- **Time series:** QuestDB, TDengine, CnosDB, Apache IoTDB, InfluxDB, VictoriaMetrics
- **Databases from China:** OpenTenBase, TiDB, OceanBase, GoldenDB, TDSQL, PolarDB for MySQL, GreatSQL, GBase, openGauss, GaussDB, KWDB, KingbaseES, HighGo, UXDB, YashanDB, Vastbase, Dameng, Transwarp Inceptor, ArgoDB, SunDB, OSCAR, XuguDB

InfluxDB 3 and Apache Ignite 3 have entries of their own. For anything else, use JDBCX or your own JDBC driver. Some engines need a driver, which the app downloads when you ask for it.

</details>

## Install

Download the file for your system from the [Releases](https://github.com/maremon7415/querymancer/releases) page.

| System | File | Install it |
| --- | --- | --- |
| Arch Linux | `.pkg.tar.zst` | `sudo pacman -U querymancer-*.pkg.tar.zst` |
| Ubuntu 24.04, Debian 13 or newer | `.deb` | `sudo apt install ./Querymancer_*.deb` |
| Fedora | `.rpm` | `sudo dnf install ./Querymancer-*.rpm` |
| Another recent Linux | `.AppImage` | Make it executable and open it |
| Windows 10 and 11 | `-setup.exe` | Open it |

The files are not signed, so Windows shows "Windows protected your PC". Choose **More info**, then **Run anyway**.

The app does not update itself. Look at the Releases page for a new version.

## What it connects to

Querymancer has no account and sends no usage reports. It reaches the internet for:

- the databases you add, and an AI provider if you set one up;
- DBX's servers, DBX's GitHub page and npm. Shortly after each start the app asks them whether the drivers, plugins and MCP server have a newer version, and what you choose to install is downloaded from there. We do not run servers of our own.

DBX tells its server about every plugin install, with a random id for your computer. We took that out.

## Guides

We have not written our own guides yet. The features work the same as in DBX, so until then its
[documentation](https://dbxio.com/en/docs/what-is-dbx) helps here too.

## Build it yourself

You need Node.js 22.13 or newer, pnpm 10.34.7 and Rust 1.88 or newer. On Ubuntu and Debian also:

```bash
sudo apt-get install -y libwebkit2gtk-4.1-dev libgtk-3-dev libappindicator3-dev librsvg2-dev patchelf libssl-dev
```

Then:

```bash
git clone https://github.com/maremon7415/querymancer.git
cd querymancer
make
```

`make` installs the packages it needs and opens a development version. [FORK.md](FORK.md) explains the release builds and installers.

## Help out

Bug reports are the most useful thing right now, above all from Windows and from databases we have not tried.
[Open an issue](https://github.com/maremon7415/querymancer/issues) or read [CONTRIBUTING.md](CONTRIBUTING.md). Please report bugs in Querymancer here, not to DBX.

## Credits and license

Thank you to [t8y2 and all DBX contributors](https://github.com/t8y2/dbx/graphs/contributors), who wrote most of this program.
The DBX project does not run or support Querymancer.

Querymancer is under the [Apache License 2.0](LICENSE), the same license as DBX. [NOTICE](NOTICE) names other people's work inside it.
