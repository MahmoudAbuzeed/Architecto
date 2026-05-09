import type { TopicConfig } from './topics.config';

export const LINUX_TOPICS: TopicConfig[] = [
  {
    slug: 'linux-basics',
    title: 'Linux Command Line Basics',
    description:
      'Master the Linux command line — file operations, navigation, text processing, and basic scripting.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Navigate the filesystem with cd, ls, pwd, find',
      'Manage files and directories: cp, mv, rm, mkdir, ln',
      'Read and edit files: cat, less, head, tail, nano, vim basics',
      'Use pipes and redirection: |, >, >>, <, 2>&1',
      'Search with grep and find',
    ],
  },
  {
    slug: 'linux-permissions',
    title: 'File Permissions & Users',
    description:
      'Manage Linux file permissions, ownership, and user/group management.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Interpret octal and symbolic permission notation (rwxr-xr-x)',
      'Apply chmod, chown, and chgrp correctly',
      'Use sudo and understand the sudoers configuration',
      'Create and manage users and groups',
      'Apply special permissions: SUID, SGID, sticky bit',
    ],
  },
  {
    slug: 'linux-shell-scripting',
    title: 'Shell Scripting',
    description:
      'Automate tasks with bash scripts — variables, control flow, functions, and error handling.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write shell scripts with variables, arguments, and conditionals',
      'Use for, while, and until loops',
      'Define and call shell functions',
      'Handle errors with set -euo pipefail and trap',
      'Apply common patterns: logging, lock files, argument parsing',
    ],
  },
  {
    slug: 'linux-process-management',
    title: 'Process Management',
    description:
      'Manage Linux processes — viewing, controlling, signals, and job control.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'View processes with ps, top, and htop',
      'Send signals: kill, killall, SIGTERM, SIGKILL',
      'Manage background jobs: bg, fg, nohup, disown',
      'Monitor resource usage with top, iotop, and nethogs',
      'Use strace and ltrace to trace system calls',
    ],
  },
  {
    slug: 'linux-systemd',
    title: 'Systemd & Service Management',
    description:
      'Manage Linux services, boot processes, and system units with systemd.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Start, stop, enable, and disable services with systemctl',
      'Write systemd unit files for custom services',
      'View service logs with journalctl',
      'Understand the boot process and target units',
      'Set resource limits with systemd slices and cgroups',
    ],
  },
  {
    slug: 'linux-networking',
    title: 'Linux Networking',
    description:
      'Configure and diagnose Linux networking — interfaces, routing, and network troubleshooting.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure network interfaces with ip addr and ip link',
      'Manage routing tables with ip route',
      'Diagnose connectivity with ping, traceroute, nc, and curl',
      'Configure firewall rules with iptables and nftables',
      'Monitor network traffic with ss, netstat, and tcpdump',
    ],
  },
  {
    slug: 'linux-file-systems',
    title: 'File Systems & Storage',
    description:
      'Manage Linux file systems — partitioning, mounting, LVM, and disk troubleshooting.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Partition disks with fdisk and parted',
      'Format and mount ext4, xfs, and tmpfs filesystems',
      'Use LVM for flexible volume management',
      'Check and repair filesystems with fsck',
      'Monitor disk usage with df, du, and iostat',
    ],
  },
  {
    slug: 'linux-performance',
    title: 'Linux Performance Analysis',
    description:
      'Profile and tune Linux system performance — CPU, memory, I/O, and network.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use the USE method (Utilization, Saturation, Errors) for performance analysis',
      'Profile CPU with perf and FlameGraphs',
      'Analyze memory with vmstat, free, and smaps',
      'Profile I/O with iostat and iotop',
      "Apply Brendan Gregg's Linux Performance Tools methodology",
    ],
  },
  {
    slug: 'linux-security',
    title: 'Linux Security Hardening',
    description:
      'Harden Linux systems — SSH hardening, kernel security, and compliance scanning.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Harden SSH: disable root login, use key auth, restrict ciphers',
      'Apply kernel parameters for security (sysctl hardening)',
      'Configure AppArmor or SELinux for mandatory access control',
      'Run CIS Benchmark scans with Lynis',
      'Set up fail2ban for intrusion prevention',
    ],
  },
  {
    slug: 'linux-automation',
    title: 'Linux Automation with Ansible',
    description:
      'Automate Linux configuration management at scale with Ansible.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write Ansible playbooks for configuration management',
      'Apply Ansible roles for reusable automation',
      'Use Ansible inventory for host management',
      'Apply idempotent tasks with check mode',
      'Run Ansible in CI for automated infrastructure configuration',
    ],
  },
];
