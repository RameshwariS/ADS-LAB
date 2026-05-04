# Windows Native Cassandra Cluster Setup

These notes document how to repeat Assignment 10 without Docker by running multiple Cassandra node folders on one Windows machine.

## Single Windows Machine

1. Download and extract Apache Cassandra three times:

```text
C:\cassandra-cluster\node1
C:\cassandra-cluster\node2
C:\cassandra-cluster\node3
```

2. Use these ports:

| Node | listen_address | native_transport_port | storage_port | jmx_port |
| --- | --- | --- | --- | --- |
| node1 | `127.0.0.1` | `9042` | `7000` | `7199` |
| node2 | `127.0.0.2` | `9043` | `7001` | `7200` |
| node3 | `127.0.0.3` | `9044` | `7002` | `7201` |

3. Edit `conf/cassandra.yaml` in every node folder:

```yaml
cluster_name: '2026GRP00'
endpoint_snitch: GossipingPropertyFileSnitch
num_tokens: 16
seed_provider:
  - class_name: org.apache.cassandra.locator.SimpleSeedProvider
    parameters:
      - seeds: "127.0.0.1"
```

4. Node-specific settings:

For node1:

```yaml
listen_address: 127.0.0.1
rpc_address: 127.0.0.1
native_transport_port: 9042
storage_port: 7000
```

For node2:

```yaml
listen_address: 127.0.0.2
rpc_address: 127.0.0.2
native_transport_port: 9043
storage_port: 7001
```

For node3:

```yaml
listen_address: 127.0.0.3
rpc_address: 127.0.0.3
native_transport_port: 9044
storage_port: 7002
```

5. Edit `conf/cassandra-rackdc.properties` in all nodes:

```properties
dc=DC1
rack=RAC1
```

6. Ensure each node has separate data directories:

```yaml
data_file_directories:
  - C:\cassandra-cluster\node1\data\data
commitlog_directory: C:\cassandra-cluster\node1\data\commitlog
saved_caches_directory: C:\cassandra-cluster\node1\data\saved_caches
hints_directory: C:\cassandra-cluster\node1\data\hints
```

Use matching `node2` and `node3` paths for the other folders.

7. Start the nodes in order:

```powershell
cd C:\cassandra-cluster\node1\bin
.\cassandra.bat

cd C:\cassandra-cluster\node2\bin
.\cassandra.bat

cd C:\cassandra-cluster\node3\bin
.\cassandra.bat
```

8. Verify:

```powershell
cd C:\cassandra-cluster\node1\bin
.\nodetool.bat status
.\nodetool.bat describecluster
.\cqlsh.bat 127.0.0.1 9042
```

## Physical Lab Machines

Use the same cluster name on all machines:

```yaml
cluster_name: '2026GRP00'
endpoint_snitch: GossipingPropertyFileSnitch
```

Example layout:

| Machine | IP address | Role |
| --- | --- | --- |
| Machine 1 | `192.168.1.101` | seed node |
| Machine 2 | `192.168.1.102` | data node |
| Machine 3 | `192.168.1.103` | data node |
| Machine 4 | `192.168.1.104` | optional data node |

Set each machine's `listen_address` and `broadcast_rpc_address` to its own IP. Set the seed list on every machine to the seed node:

```yaml
listen_address: <this-machine-ip>
rpc_address: 0.0.0.0
broadcast_rpc_address: <this-machine-ip>
seed_provider:
  - class_name: org.apache.cassandra.locator.SimpleSeedProvider
    parameters:
      - seeds: "192.168.1.101"
```

Start the seed node first, then start the other machines. Verify from the seed:

```powershell
nodetool status
nodetool ring
nodetool describecluster
```
