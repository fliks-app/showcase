export type InstallLine = { cmd: string } | { note: string };

export interface Install {
  id: string;
  /** Whether a download link next to the guide makes sense (desktop apps). */
  dl: boolean;
  /** `note` values are keys under install.items.<id>. */
  lines: InstallLine[];
}

const c = (cmd: string): InstallLine => ({ cmd });
const n = (note: string): InstallLine => ({ note });

export const INSTALLS: Install[] = [
  {
    id: 'docker',
    dl: false,
    lines: [
      c('curl -LO https://raw.githubusercontent.com/fliks-app/fliks/main/docker-compose.example.yml'),
      c('mv docker-compose.example.yml docker-compose.yml'),
      n('n1'),
      c('docker compose up -d'),
      n('n2'),
    ],
  },
  { id: 'windows', dl: true, lines: [n('n1'), n('n2'), n('n3')] },
  { id: 'macos', dl: true, lines: [n('n1'), n('n2'), n('n3')] },
  { id: 'truenas', dl: false, lines: [n('n1'), n('n2'), n('n3'), n('n4')] },
  {
    id: 'sources',
    dl: false,
    lines: [
      c('git clone https://github.com/fliks-app/fliks.git'),
      c('cd fliks/server'),
      c('SQLX_OFFLINE=true cargo build --release --locked -p fliks-server'),
      n('n1'),
    ],
  },
];
