import {
  appleAppId,
  APPLE_TEAM_ID_PLACEHOLDER,
  CAMINHO_OAUTH_NATIVO,
} from "@/lib/ios-nativo";

export type EnvAasa = Record<string, string | undefined>;

export function teamIdApple(env: EnvAasa = process.env as EnvAasa): string {
  const bruto = env.APPLE_TEAM_ID?.trim();
  return bruto || APPLE_TEAM_ID_PLACEHOLDER;
}

/** Arquivo apple-app-site-association servido em /.well-known/ */
export function documentoAasa(env: EnvAasa = process.env as EnvAasa) {
  return {
    applinks: {
      apps: [] as string[],
      details: [
        {
          appID: appleAppId(teamIdApple(env)),
          paths: [CAMINHO_OAUTH_NATIVO, `${CAMINHO_OAUTH_NATIVO}/*`],
        },
      ],
    },
  };
}
