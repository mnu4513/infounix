import { motion } from "framer-motion";
import Head from "next/head";
import TerminalOutput from "../../components/TerminalOutput";
import PageShell from "../../components/common/PageShell";

export default function DiskReplacementSOP() {
  return (
    <PageShell width="max-w-5xl">
      <Head>
        <title>Disk Replacement for Kernel Zone under Solaris Cluster | SOP | InfoUnix</title>
      </Head>
    <div className="text-gray-800 dark:text-gray-300">
      {/* Header */}
      <header className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-gray-500 dark:text-gray-400">
          Solaris Cluster · Kernel Zone Administration
        </p>

        <h1 className="mt-2 text-3xl font-bold bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
          Disk Replacement for Kernel Zone under Solaris Cluster
        </h1>

        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          This document explains the complete process of replacing or expanding
          a disk assigned to a Solaris Kernel Zone running inside a Solaris
          Cluster environment. The procedure includes SAN rescan, DID device
          verification, ZFS pool replacement and cluster synchronization.
        </p>

        <div className="mt-5 h-px w-full bg-gradient-to-r from-indigo-500 via-gray-500 to-transparent" />
      </header>

      {/* Main Content */}
      <div className="space-y-8">

        {/* Step 1 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            1. Change Management Process
          </h2>

          <p className="mb-3">
            Disk replacement activity normally begins with a formal Change
            Management (CM) request raised by the requesting application or
            infrastructure team.
          </p>

          <ul className="list-disc pl-6 space-y-2">
            <li>
              The requesting team raises a request for additional storage or
              replacement of an existing LUN.
            </li>

            <li>
              The storage team provisions and presents the new SAN LUN to all
              required cluster nodes.
            </li>

            <li>
              The UNIX or ESO team performs operating system level disk
              configuration, Kernel Zone device assignment and ZFS pool
              replacement activities.
            </li>

            <li>
              All activities should be performed during an approved maintenance
              window to avoid unexpected service interruptions.
            </li>
          </ul>
        </motion.section>

        {/* Step 2 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            2. Identify Kernel Zones on Cluster Node
          </h2>

          <p className="mb-4">
            Log in to the Solaris Cluster global zone and identify all running
            Kernel Zones using the <code>zoneadm list -icv</code> command.
          </p>

          <TerminalOutput
            content={`{op}@ylasg810 # zoneadm list -icv
  ID NAME             STATUS      PATH                         BRAND      IP    
   0 global           running     /                            solaris    shared
  18 yvks3350         running     -                            solaris-kz excl  
  20 yvks2910         running     -                            solaris-kz excl  
  21 yvks01d0         running     -                            solaris-kz excl  
  22 yvks3370         running     -                            solaris-kz excl  
  23 yvks3380         running     -                            solaris-kz excl  
  25 yvks0430         running     -                            solaris-kz excl  
  27 yvks02r0         running     -                            solaris-kz excl  
  29 yvks00p0         running     -                            solaris-kz excl  
{op}@ylasg810 #`}
          />

          <p className="mt-4">
            The command displays all configured Solaris zones along with their
            operational state.
          </p>

          <p className="mt-2">
            In an active-active or active-passive cluster setup:
          </p>

          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>
              Active node zones usually appear in <b>running</b> state.
            </li>

            <li>
              Passive node zones may appear in <b>configured</b> state.
            </li>
          </ul>

          <p className="mt-3">
            Identify the Kernel Zone where disk replacement activity needs to
            be performed.
          </p>
        </motion.section>

        {/* Step 3 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            3. Verify Filesystem and ZFS Pool Inside Kernel Zone
          </h2>

          <p className="mb-4">
            Log in to the target Kernel Zone and identify the filesystem,
            mountpoint and ZFS pool associated with the disk that needs to be
            replaced or expanded.
          </p>

          <TerminalOutput
            content={`# df -h | grep <filesystem>
# df -h <mountpoint>
# zpool status <pool_name>`}
          />

          <p className="mt-4">
            Example output:
          </p>

          <TerminalOutput
            content={`root@yvks0430:~# df -h /users99

Filesystem                 Size   Used  Available Capacity  Mounted on
yvks0430dg09/users99vol    139G  5.71G       133G     5%    /users99

root@yvks0430:~# zpool status yvks0430dg09

  pool: yvks0430dg09
 state: ONLINE
config:

        NAME          STATE      READ WRITE CKSUM
        yvks0430dg09  ONLINE        0     0     0
            c1d26     ONLINE        0     0     0

errors: No known data errors`}
          />

          <p className="mt-4">
            Carefully note the following details before continuing:
          </p>

          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>ZFS pool name</li>
            <li>Mountpoint or filesystem path</li>
            <li>Existing disk identifier</li>
            <li>DID device mapping</li>
            <li>LUN ID and storage metadata</li>
            <li>Existing disk capacity</li>
          </ul>
        </motion.section>

        {/* Step 4 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            4. Rescan SAN Disks on Cluster Node
          </h2>

          <p className="mb-4">
            After the storage team presents the new LUN, perform a SAN rescan
            on the Solaris Cluster node to discover newly attached storage
            devices.
          </p>

          <TerminalOutput
            content={`{op}@ylasg810 # rescan_san.sh

cfgadm -c configure c3
cfgadm -c configure c4
devfsadm -Cv
/usr/cluster/bin/cldevice clear
/usr/cluster/bin/cldevice refresh
/usr/cluster/bin/cldevice populate`}
          />

          <p className="mt-4">
            The SAN rescan process performs the following operations:
          </p>

          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>Detects newly presented SAN LUNs</li>
            <li>Refreshes Solaris device tree</li>
            <li>Updates Solaris Cluster DID mappings</li>
            <li>Synchronizes shared devices across cluster nodes</li>
          </ul>

          <p className="mt-4">
            Verify newly detected disks using:
          </p>

          <TerminalOutput
            content={`{op}@ylasg810 # vxfabric.sh -a`}
          />

          <p className="mt-4">
            Compare old and newly presented disks carefully.
          </p>

          <TerminalOutput
            content={`New Disk (260GB): 6000097011BD06E444E5008D00000C12 c1d13/d201
Old Disk (170GB): 6000097011BD06E444E5008D0000065D c1d26/d193`}
          />

          <p className="mt-4">
            Cross-check the DID device assignment in the Kernel Zone
            configuration.
          </p>

          <TerminalOutput
            content={`# zonecfg -z <kernel_zone> info`}
          />
        </motion.section>

        {/* Step 5 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            5. Add New Disk to Kernel Zone
          </h2>

          <p className="mb-4">
            Add the newly discovered DID device to the target Kernel Zone using
            <code> zonecfg </code>.
          </p>

          <TerminalOutput
            content={`zonecfg -z <kernel_zone>
add device
set storage=dev:did/dsk/<DID_ID>
info
end
verify
commit
exit`}
          />

          <p className="mt-4">
            Example configuration:
          </p>

          <TerminalOutput
            content={`zonecfg:yvks0430> add device
zonecfg:yvks0430:device> set storage=dev:did/dsk/d218
zonecfg:yvks0430:device> info
device 30:
      storage: dev:did/dsk/d218
      id: 2
zonecfg:yvks0430> verify
zonecfg:yvks0430> commit`}
          />

          <p className="mt-4">
            Apply the updated zone configuration:
          </p>

          <TerminalOutput
            content={`# zoneadm -z <kernel_zone> verify
# zoneadm -z <kernel_zone> apply`}
          />

          <p className="mt-4">
            After applying the configuration, log in to the Kernel Zone and
            verify that the new disk is visible.
          </p>

          <TerminalOutput
            content={`# zlogin <kernel_zone>
# echo | format`}
          />
        </motion.section>

        {/* Step 6 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            6. Replace Disk in ZFS Pool
          </h2>

          <p className="mb-4">
            Inside the Kernel Zone, replace the old disk with the newly added
            disk in the ZFS pool.
          </p>

          <TerminalOutput
            content={`# zpool replace <pool_name> <old_disk> <new_disk>
# zpool status <pool_name>`}
          />

          <p className="mt-4">
            Example:
          </p>

          <TerminalOutput
            content={`root@yvks0430:/# zpool replace yvks0430dg09 c1d26 c1d13
root@yvks0430:/# zpool status yvks0430dg09`}
          />

          <p className="mt-4">
            The replacement process triggers resilvering, where ZFS copies data
            from the old disk to the new disk.
          </p>

          <p className="mt-2">
            Continue monitoring the pool status until resilvering completes and
            the pool state returns to <b>ONLINE</b>.
          </p>
        </motion.section>

        {/* Step 7 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            7. Remove Old Disk from Kernel Zone
          </h2>

          <p className="mb-4">
            Once resilvering completes successfully, remove the old DID device
            from the Kernel Zone configuration.
          </p>

          <TerminalOutput
            content={`zonecfg -z <kernel_zone>
remove device id=<old_disk_id>
verify
commit
exit`}
          />

          <p className="mt-4">
            Example:
          </p>

          <TerminalOutput
            content={`zonecfg:yvks0430> remove device id=6
zonecfg:yvks0430> verify
zonecfg:yvks0430> commit`}
          />

          <p className="mt-4">
            Apply the updated zone configuration:
          </p>

          <TerminalOutput
            content={`# zoneadm -z <kernel_zone> verify
# zoneadm -z <kernel_zone> apply`}
          />
        </motion.section>

        {/* Step 8 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            8. Remove Old Disk from Cluster Node
          </h2>

          <p className="mb-4">
            Offline and remove the old disk from the Solaris Cluster node after
            confirming that it is no longer used by the Kernel Zone or ZFS
            pool.
          </p>

          <TerminalOutput
            content={`# luxadm -e offline /dev/rdsk/<old_LUN>
# /usr/cluster/bin/cldevice clear
# /usr/cluster/bin/cldevice refresh
# /usr/cluster/bin/cldevice populate`}
          />

          <p className="mt-4">
            These commands refresh Solaris Cluster device mappings and remove
            stale references to the old disk.
          </p>
        </motion.section>

        {/* Step 9 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            9. Synchronize Zone Configuration Between Cluster Nodes
          </h2>

          <p className="mb-4">
            Synchronize updated Kernel Zone XML configuration files across all
            cluster nodes to maintain consistency.
          </p>

          <TerminalOutput
            content={`# scp -p /etc/zones/<kernel_zone>.xml node2:/etc/zones/<kernel_zone>.xml`}
          />

          <p className="mt-4">
            This ensures failover nodes contain the same Kernel Zone device
            configuration and DID mappings.
          </p>
        </motion.section>

        {/* Completion */}
        <section className="rounded-2xl border border-green-400 bg-green-50 dark:bg-green-950 p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-green-700 dark:text-green-300">
            ✅ Procedure Completed Successfully
          </h2>

          <p className="mt-3 text-green-800 dark:text-green-200">
            The Kernel Zone is now operating with the newly assigned disk and
            the previous disk has been completely removed from Solaris Cluster
            configuration and ZFS pool membership.
          </p>
        </section>

        {/* Important Note */}
        <section className="rounded-2xl border border-yellow-400 bg-yellow-50 dark:bg-yellow-950 p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-yellow-700 dark:text-yellow-300">
            ⚠️ Important Operational Notes
          </h2>

          <ul className="list-disc pl-6 mt-4 space-y-2 text-yellow-800 dark:text-yellow-200">
            <li>
              Always verify ZFS resilver completion before removing the old
              disk.
            </li>

            <li>
              Use <code>/dev/rdsk</code> instead of block devices while
              offlining storage devices.
            </li>

            <li>
              Confirm cluster DID mappings carefully before assigning disks to
              Kernel Zones.
            </li>

            <li>
              Keep a backup of Kernel Zone XML configuration files before
              making changes.
            </li>
          </ul>
        </section>
      </div>
    </div>
    </PageShell>
  );
}
