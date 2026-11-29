/* Lesson: Cloud basics (AWS/Azure) — cloud security track, lesson 1.
   Pure data: the renderer in ui.jsx knows how to draw every section kind. */

export default {
  title: 'Cloud basics (AWS/Azure)',
  sections: [
    {
      kind: 'story',
      heading: 'A datacentre you rent by the second',
      body: [
        'Somewhere in Mumbai sits a warehouse with no shop and no signboard, holding thousands of computers. That building is an AWS datacentre, and companies all over India rent pieces of it — by the second.',
        'That is the whole cloud idea: the cloud is renting someone else\'s datacentre and paying only for the seconds you use. You already know the security core — CIA, crypto, phishing, Nmap. Now you learn the building you will defend.',
        'Notice the word rent, not buy. A startup with ₹50,000 can switch on the same machines a giant uses, then switch them off before lunch. That flexibility is why almost every Indian company now runs at least part of itself in the cloud.',
      ],
    },
    {
      kind: 'terms',
      heading: 'Words you\'ll hear now',
      items: [
        ['Cloud provider', 'A company that rents out compute, storage, and networking — AWS, Microsoft Azure, Google Cloud.'],
        ['Region', 'A physical location with a cluster of datacentres, named by place — AWS\'s Mumbai region is ap-south-1.'],
        ['Availability Zone (AZ)', 'One datacentre (or a few together) inside a region. A region has several, so one fire cannot stop everything.'],
        ['Instance', 'A rented virtual machine (VM) — a full computer running inside a shared physical one.'],
        ['Bucket', 'Cloud file storage — a named container you drop files into and read back from anywhere.'],
        ['VPC', 'Virtual Private Cloud — your own private slice of the provider\'s network, fenced off from other customers.'],
      ],
    },
    {
      kind: 'flow',
      heading: 'What you actually rent',
      steps: [
        'You ask for compute: an instance — a VM in a chosen size, like small, medium, or very large.',
        'You ask for storage: a bucket for files, or a disk attached to your VM.',
        'You ask for networking: a VPC with private address space, plus firewall rules around everything.',
        'You pick a region — Mumbai (ap-south-1) keeps the machines physically close to Indian users.',
        'The provider does the heavy work: racks, power, cooling, cables, and physical security guards.',
        'Billing runs per second. A stopped machine costs almost nothing — a stopped lab is a free lab.',
      ],
    },
    {
      kind: 'analogy',
      text: 'Think of electricity. Nobody builds a personal power plant; you plug into the grid and pay per unit. Cloud compute works the same way: the provider runs the enormous machinery, you draw what you need, and the meter runs per second. And like electricity, the safety rules inside your own house are still yours — the grid delivers safe power to your socket, but a frayed wire in your room is your problem.',
    },
    {
      kind: 'example',
      heading: 'Flipkart-scale sales, rented by the second',
      body: [
        'During Big Billion Days, Flipkart\'s traffic multiplies many times overnight. Buying enough servers for the peak would mean idle machines for the other 360 days — so instead it scales up rented capacity for the sale and scales back down after. Flipkart has run almost entirely on AWS for years for exactly this reason.',
        'Your future employer\'s app will work the same way: scale out before a sale, scale in after, pay for what was actually used. That elasticity is only possible on rented, per-second infrastructure — and it is why cloud skills show up in nearly every job post you will read.',
      ],
    },
    {
      kind: 'compare',
      heading: 'One idea, three names',
      rows: [
        ['AWS', 'Azure', 'Google Cloud (GCP)'],
        ['Rented VM: EC2', 'Rented VM: Virtual Machine', 'Rented VM: Compute Engine'],
        ['File store: S3 buckets', 'File store: Blob Storage', 'File store: Cloud Storage'],
        ['Private network: VPC', 'Private network: Virtual Network', 'Private network: VPC'],
        ['Audit log: CloudTrail', 'Audit log: Activity Log', 'Audit log: Cloud Audit Logs'],
        ['India region: Mumbai', 'India region: Central India', 'India region: Mumbai'],
      ],
    },
    {
      kind: 'story',
      heading: 'Shared responsibility: the building vs your flat',
      body: [
        'The provider owns the building: guards at the gate, cameras, power backups, and the security of the hardware itself. That part you will never touch, and it is genuinely well defended.',
        'You own everything you configure: which bucket is public, which port is open, which user has admin, whether the data is encrypted. Security groups, IAM policies, encryption settings, logging switches — none of these are set correctly for you by magic.',
        'Almost every cloud breach you will study in this track happened on your side of the line: a configuration, not the building. This split is called the shared responsibility model, and remembering it is the first professional habit of cloud security.',
      ],
    },
    {
      kind: 'example',
      heading: 'Where your data lives: regions and rules',
      body: [
        'AWS has a real region in Mumbai (ap-south-1) and another in Hyderabad (ap-south-2). Azure runs Central India (Pune) and South India (Chennai). Google Cloud runs Mumbai and Delhi. These are not marketing names — they are places with addresses, power grids, and monsoons.',
        'Where your data physically sits matters. Indian data-protection law (the DPDP Act) and rules such as UIDAI\'s for Aadhaar-handling firms push companies to keep certain data inside Indian borders. So "which region?" is a compliance question, not just a speed question. When you hear data residency, it means exactly this: the law says which building your bytes live in.',
      ],
    },
    {
      kind: 'story',
      heading: 'The free tier is your lab',
      body: [
        'AWS, Azure, and GCP all give new accounts a free tier: a small VM, a small bucket, some log storage — free within monthly limits. For your first year, that is more lab than most colleges ever provide, and every lesson in this track runs on it.',
        'Two guardrails, learnt the hard way by many students. First, set a billing alarm on day one — a budget alert at a small limit like ₹200. Second, stop every VM when you finish; a forgotten running instance is the classic way a free lab becomes a bill.',
      ],
    },
    {
      kind: 'keys',
      heading: 'Remember these',
      points: [
        'The cloud is renting someone else\'s datacentre by the second — compute, storage, and networking.',
        'Compute = a VM (EC2-style). Storage = a bucket (S3-style). Networking = a private VPC.',
        'Regions are physical places; Mumbai (ap-south-1) is a real AWS region.',
        'Shared responsibility: the provider secures the building; you secure the configuration.',
        'The free tier is your lab — with a billing alarm set on day one.',
      ],
    },
    {
      kind: 'scenario',
      body: [
        'A senior says: "put up a small test server for Friday\'s demo." You now answer like a cloud person. Pick the Mumbai region for latency, a free-tier-sized instance, a bucket only if truly needed, a VPC with no public ports, and a billing alarm before you click anything.',
        'Then you say the line that shows you understand the model: "the machine is the provider\'s responsibility — its ports, users, and data are mine."',
      ],
    },
    {
      kind: 'check',
      items: [
        {
          q: 'In the shared responsibility model, who must turn on encryption for your bucket data?',
          options: ['You — encryption is configuration', 'The provider — it owns the building', 'Nobody — it is automatic everywhere'],
          answer: 0,
          why: 'The building is the provider\'s job; settings on your data — encryption, access, logging — are yours.',
        },
        {
          q: 'AWS\'s Mumbai region code is…',
          options: ['us-east-1', 'ap-south-1', 'mumbai-1'],
          answer: 1,
          why: 'AWS names regions by continent plus a number: ap-south-1 is Mumbai, ap-south-2 is Hyderabad.',
        },
        {
          q: 'A VM that is stopped (not deleted) costs…',
          options: ['Full price', 'Double price', 'Nearly nothing — disk storage only'],
          answer: 2,
          why: 'You pay per second of running time. Stopped machines cost only their stored disk — that is why you stop the lab.',
        },
      ],
    },
    {
      kind: 'remember',
      points: [
        'Cloud = rented datacentre, billed by the second: compute, storage, network.',
        'One idea, three names: EC2/VM/Compute Engine, S3/Blob/Cloud Storage, VPC/VNet/VPC.',
        'The building is the provider\'s job; the configuration is yours.',
        'Region choice = latency plus law. Mumbai is ap-south-1.',
        'Free tier first, billing alarm always.',
      ],
    },
  ],
};
