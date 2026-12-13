// pages/course/linux/network-configuration.js
import React from "react";
import { FiGlobe, FiWifi, FiServer, FiShield } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Networking on RHEL 9",
    paragraphs: [
      "On RHEL 9 the network is managed by **NetworkManager**. You configure it with `nmcli` (command line), `nmtui` (text menus) or the desktop settings. Every saved configuration is a **connection profile** bound to a **device** (interface) such as `ens160`.",
      "Profiles are stored in **keyfile** format in `/etc/NetworkManager/system-connections/<name>.nmconnection`. The old `/etc/sysconfig/network-scripts/ifcfg-*` files from RHEL 7 and 8 are deprecated. Likewise, `ifconfig`, `route` and `netstat` (package `net-tools`) are replaced by `ip` and `ss`.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    cols: 2,
    items: [
      { icon: FiWifi, title: "Device versus connection", text: "A **device** is the physical or virtual interface. A **connection** is the set of settings applied to it. One device can have several profiles, but only one active at a time." },
      { icon: FiGlobe, title: "IP, prefix and gateway", text: "An address like `192.168.1.20/24` plus a default gateway (`192.168.1.1`) for traffic leaving the local subnet." },
      { icon: FiServer, title: "Name resolution", text: "DNS servers set in the connection are written by NetworkManager into `/etc/resolv.conf`. `/etc/hosts` is checked first for static names." },
      { icon: FiShield, title: "firewalld", text: "Even with correct IP settings, a service is unreachable until its port or service is allowed in the firewall zone." },
    ],
  },
  {
    type: "terminal",
    heading: "Inspecting the network with ip",
    snippets: [
      {
        title: "Show addresses with ip a",
        description: "`ip -br a` gives a compact one-line-per-interface view. `ifconfig` is the old equivalent.",
        content: `[root@localhost ~]# ip a show ens160
2: ens160: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP group default qlen 1000
    link/ether 00:0c:29:4a:7b:1e brd ff:ff:ff:ff:ff:ff
    altname enp3s0
    inet 192.168.1.20/24 brd 192.168.1.255 scope global noprefixroute ens160
       valid_lft forever preferred_lft forever
    inet6 fe80::20c:29ff:fe4a:7b1e/64 scope link noprefixroute
       valid_lft forever preferred_lft forever
[root@localhost ~]# ip -br a
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens160           UP             192.168.1.20/24 fe80::20c:29ff:fe4a:7b1e/64`,
      },
      {
        title: "Show routes and link state",
        description: "The `default` route is your gateway. `ip -s link` shows packet and error counters.",
        content: `[root@localhost ~]# ip r
default via 192.168.1.1 dev ens160 proto static metric 100
192.168.1.0/24 dev ens160 proto kernel scope link src 192.168.1.20 metric 100
[root@localhost ~]# ip route get 8.8.8.8
8.8.8.8 via 192.168.1.1 dev ens160 src 192.168.1.20 uid 0
    cache
[root@localhost ~]# ip -s link show ens160 | head -6
2: ens160: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP mode DEFAULT group default qlen 1000
    link/ether 00:0c:29:4a:7b:1e brd ff:ff:ff:ff:ff:ff
    RX:  bytes packets errors dropped  missed   mcast
      48211876   61204      0       0       0     112
    TX:  bytes packets errors dropped carrier collsns
       3912044   20117      0       0       0       0`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Configuring with nmcli",
    text: "Changes made with `ip addr add` are lost at reboot. Use `nmcli` for anything that must persist.",
    snippets: [
      {
        title: "List devices and connections",
        description: "`nmcli dev status` shows interfaces; `nmcli con show` shows profiles and which device each is active on.",
        content: `[root@localhost ~]# nmcli dev status
DEVICE  TYPE      STATE                   CONNECTION
ens160  ethernet  connected               ens160
ens224  ethernet  disconnected            --
lo      loopback  connected (externally)  lo
[root@localhost ~]# nmcli con show
NAME    UUID                                  TYPE      DEVICE
ens160  2f6c1a7e-9b3d-4e85-a1c2-7d8e9f0a1b2c  ethernet  ens160
lo      5b0e7a1c-3d2f-4c8b-9e6a-1f2d3c4b5a69  loopback  lo`,
      },
      {
        title: "Change an existing profile to a static IP",
        description: "Set the method to `manual`, then reactivate the connection with `con up`. If you are connected over SSH on this interface, double-check the values first.",
        content: `[root@localhost ~]# nmcli con mod ens160 \\
    ipv4.method manual \\
    ipv4.addresses 192.168.1.20/24 \\
    ipv4.gateway 192.168.1.1 \\
    ipv4.dns "192.168.1.5 8.8.8.8" \\
    ipv4.dns-search lab.local \\
    connection.autoconnect yes
[root@localhost ~]# nmcli con up ens160
Connection successfully activated (D-Bus active path: /org/freedesktop/NetworkManager/ActiveConnection/4)
[root@localhost ~]# nmcli -g ipv4.method,ipv4.addresses,ipv4.gateway,ipv4.dns con show ens160
manual
192.168.1.20/24
192.168.1.1
192.168.1.5,8.8.8.8`,
      },
      {
        title: "Add a new connection on a second interface",
        description: "`con add` creates a profile. Here `ens224` gets a static address on a backup network with no gateway.",
        content: `[root@localhost ~]# nmcli con add type ethernet con-name backup-net ifname ens224 \\
    ipv4.method manual ipv4.addresses 10.10.10.20/24 ipv6.method disabled
Connection 'backup-net' (8e1f2a3b-4c5d-46e7-8f90-a1b2c3d4e5f6) successfully added.
[root@localhost ~]# nmcli con up backup-net
Connection successfully activated (D-Bus active path: /org/freedesktop/NetworkManager/ActiveConnection/5)
[root@localhost ~]# cat /etc/NetworkManager/system-connections/backup-net.nmconnection
[connection]
id=backup-net
uuid=8e1f2a3b-4c5d-46e7-8f90-a1b2c3d4e5f6
type=ethernet
interface-name=ens224

[ethernet]

[ipv4]
address1=10.10.10.20/24
method=manual

[ipv6]
addr-gen-mode=default
method=disabled

[proxy]`,
      },
      {
        title: "Switch a profile back to DHCP",
        description: "Clear the static values when you return to automatic addressing.",
        content: `[root@localhost ~]# nmcli con mod ens160 ipv4.method auto ipv4.addresses "" ipv4.gateway ""
[root@localhost ~]# nmcli con up ens160
Connection successfully activated (D-Bus active path: /org/freedesktop/NetworkManager/ActiveConnection/6)`,
      },
      {
        title: "Check DNS settings",
        description: "Do not edit `/etc/resolv.conf` by hand on a NetworkManager system: it is regenerated from the connection's `ipv4.dns` settings.",
        content: `[root@localhost ~]# cat /etc/resolv.conf
# Generated by NetworkManager
search lab.local
nameserver 192.168.1.5
nameserver 8.8.8.8
[root@localhost ~]# grep ^hosts /etc/nsswitch.conf
hosts:      files dns myhostname`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Hostname and /etc/hosts",
    snippets: [
      {
        title: "Set the hostname with hostnamectl",
        description: "The change is written to `/etc/hostname` and applies immediately. Open a new shell to see it in the prompt.",
        content: `[root@localhost ~]# hostnamectl set-hostname server1.lab.local
[root@localhost ~]# hostnamectl
 Static hostname: server1.lab.local
       Icon name: computer-vm
         Chassis: vm
      Machine ID: 3f1e9c2a8b7d4c6e9a0b1c2d3e4f5a6b
         Boot ID: 9a8b7c6d5e4f40318273645546372819
  Virtualization: vmware
Operating System: Red Hat Enterprise Linux 9.5 (Plow)
          Kernel: Linux 5.14.0-503.14.1.el9_5.x86_64
    Architecture: x86-64
[root@localhost ~]# cat /etc/hostname
server1.lab.local`,
      },
      {
        title: "Add static names in /etc/hosts",
        description: "Useful for lab machines without DNS. `getent hosts` resolves names the same way applications do.",
        content: `[root@server1 ~]# cat >> /etc/hosts <<EOF
192.168.1.20   server1.lab.local   server1
192.168.1.30   server2.lab.local   server2
EOF
[root@server1 ~]# getent hosts server2
192.168.1.30    server2.lab.local server2`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Testing connectivity",
    snippets: [
      {
        title: "ping, traceroute and tracepath",
        description: "Test in order: your own IP, the gateway, an outside IP, then a name. The first one that fails shows where the problem is.",
        content: `[root@server1 ~]# ping -c 2 192.168.1.1
PING 192.168.1.1 (192.168.1.1) 56(84) bytes of data.
64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=0.412 ms
64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=0.388 ms

--- 192.168.1.1 ping statistics ---
2 packets transmitted, 2 received, 0% packet loss, time 1002ms
rtt min/avg/max/mdev = 0.388/0.400/0.412/0.012 ms
[root@server1 ~]# traceroute -n 8.8.8.8
traceroute to 8.8.8.8 (8.8.8.8), 30 hops max, 60 byte packets
 1  192.168.1.1  0.521 ms  0.490 ms  0.472 ms
 2  100.64.0.1  4.812 ms  4.790 ms  4.771 ms
 3  * * *
 4  8.8.8.8  11.204 ms  11.188 ms  11.160 ms`,
      },
      {
        title: "Query DNS with dig",
        description: "`dig` and `host` come from the `bind-utils` package. `@server` queries a specific DNS server, which helps tell a DNS problem from a network one.",
        content: `[root@server1 ~]# dnf install -y bind-utils
[root@server1 ~]# dig +short www.redhat.com
www.redhat.com.edgekey.net.
e3396.dscx.akamaiedge.net.
23.45.120.84
[root@server1 ~]# dig @8.8.8.8 rockylinux.org A +noall +answer
rockylinux.org.		300	IN	A	104.18.13.81
rockylinux.org.		300	IN	A	104.18.12.81
[root@server1 ~]# host 192.168.1.5
5.1.168.192.in-addr.arpa domain name pointer dns1.lab.local.`,
      },
      {
        title: "See listening ports with ss",
        description: "`ss -tulnp` lists TCP and UDP listening sockets with the owning process. It replaces `netstat -tulnp`.",
        content: `[root@server1 ~]# ss -tulnp
Netid State  Recv-Q Send-Q  Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0           127.0.0.1:323        0.0.0.0:*     users:(("chronyd",pid=842,fd=5))
tcp   LISTEN 0      128           0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=1043,fd=3))
tcp   LISTEN 0      511                 *:80               *:*     users:(("httpd",pid=5120,fd=4))
tcp   LISTEN 0      128              [::]:22            [::]:*     users:(("sshd",pid=1043,fd=4))
[root@server1 ~]# ss -tn state established
Recv-Q Send-Q  Local Address:Port   Peer Address:Port
0      52       192.168.1.20:22     192.168.1.10:51544`,
      },
      {
        title: "Open a service in firewalld",
        description: "Rules without `--permanent` are lost on reload. Add permanently, then reload.",
        content: `[root@server1 ~]# firewall-cmd --get-active-zones
public
  interfaces: ens160 ens224
[root@server1 ~]# firewall-cmd --list-services
cockpit dhcpv6-client ssh
[root@server1 ~]# firewall-cmd --permanent --add-service=http
success
[root@server1 ~]# firewall-cmd --permanent --add-port=8080/tcp
success
[root@server1 ~]# firewall-cmd --reload
success
[root@server1 ~]# firewall-cmd --list-all | grep -E 'services|ports'
  services: cockpit dhcpv6-client http ssh
  ports: 8080/tcp`,
      },
    ],
  },
  {
    type: "table",
    heading: "Old and new commands",
    columns: ["Legacy (net-tools)", "Modern replacement"],
    rows: [
      ["ifconfig", "`ip a` / `ip -br a`"],
      ["ifconfig eth0 up", "`ip link set ens160 up` or `nmcli con up <name>`"],
      ["route -n", "`ip r`"],
      ["netstat -tulnp", "`ss -tulnp`"],
      ["arp -n", "`ip neigh`"],
      ["ifcfg-* files", "`nmcli con` / keyfiles in `/etc/NetworkManager/system-connections/`"],
      ["service network restart", "`nmcli con up <name>` or `systemctl restart NetworkManager`"],
    ],
  },
  {
    type: "table",
    heading: "Troubleshooting network issues",
    columns: ["Symptom", "Likely cause and check"],
    rows: [
      ["Interface has no IP", "Profile not active or DHCP failed. `nmcli dev status`, `nmcli con up <name>`, `journalctl -u NetworkManager`."],
      ["Can ping gateway but not outside IPs", "Missing or wrong default route. `ip r` should show `default via <gateway>`."],
      ["Can ping 8.8.8.8 but not names", "DNS. Check `/etc/resolv.conf`, then `dig @<dns-server> name`."],
      ["Name resolves to the wrong IP", "A stale entry in `/etc/hosts`, which is checked before DNS."],
      ["Settings lost after reboot", "Configured with `ip addr add` instead of nmcli, or `connection.autoconnect no`."],
      ["Service runs but remote clients cannot connect", "Firewall. `firewall-cmd --list-all`. Also check it listens on `0.0.0.0` and not `127.0.0.1` with `ss -tlnp`."],
      ["Link is DOWN / NO-CARRIER", "Cable, switch port or VM network adapter disconnected. `ip link`, `ethtool ens160`."],
      ["Duplicate IP warnings", "Another host uses the same address. `arping -D -I ens160 192.168.1.20`."],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Changing the IP over SSH",
    text: "If you modify the connection you are logged in through, `nmcli con up` drops your session the moment the address changes. Work from the console when possible, or prepare all settings in one `nmcli con mod` command and reconnect to the new address. A mistyped gateway can cut you off completely.",
  },
  {
    type: "callout",
    tone: "tip",
    title: "Use nmtui when you are unsure",
    text: "`nmtui` gives menu-driven screens for editing connections, setting the hostname and activating profiles. It writes the same profiles as nmcli, so you can switch between them freely.",
  },
  {
    type: "practice",
    items: [
      "Show your IP address, prefix and default gateway with `ip -br a` and `ip r`.",
      "Configure `ens160` with a static IP, gateway and two DNS servers using `nmcli con mod`, then `nmcli con up`.",
      "Verify the change in `/etc/resolv.conf` and in the keyfile under `/etc/NetworkManager/system-connections/`.",
      "Set the hostname to `server1.lab.local` and add a second lab machine to `/etc/hosts`.",
      "Test with `ping`, `traceroute -n` and `dig`, and list listening ports with `ss -tulnp`.",
      "Allow the `http` service permanently in firewalld and confirm with `firewall-cmd --list-services`.",
    ],
    footer: "Next, learn to work with disks, partitions and LVM in Disks, Partitions and LVM.",
  },
];

export default function LinuxNetworkConfigurationPage() {
  return <LessonTemplate course="linux" slug="network-configuration" blocks={blocks} />;
}
