import os
from pathlib import Path

import hvac
from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parent / '.env')


def get_vault_client():
    url = os.environ.get('VAULT_ADDR', 'http://127.0.0.1:8200')

    role_id = os.environ.get('VAULT_ROLE_ID')
    secret_id = os.environ.get('VAULT_SECRET_ID')
    token = os.environ.get('VAULT_TOKEN')

    if role_id and secret_id:
        client = hvac.Client(url=url)
        client.auth.approle.login(role_id=role_id, secret_id=secret_id)
    elif token:
        client = hvac.Client(url=url, token=token)
    else:
        raise RuntimeError(
            'Configuration Vault manquante : définissez VAULT_TOKEN ou VAULT_ROLE_ID et VAULT_SECRET_ID.'
        )

    if not client.is_authenticated():
        raise RuntimeError("Impossible de s’authentifier auprès de Vault. Vérifiez les identifiants.")

    return client


def get_kv_secret(secret_path):
    client = get_vault_client()
    response = client.secrets.kv.read_secret_version(path=secret_path)

    try:
        return response['data']['data']
    except KeyError as exc:
        raise RuntimeError(f'Secret Vault introuvable : {secret_path}') from exc