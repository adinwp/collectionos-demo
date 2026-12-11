# CollectionOS Demo v0.1

Public demo for collection performance, PTP monitoring, and reconciliation.

All data is generated synthetically at runtime. Do not upload real customer, borrower, client, credential, or payment data.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
streamlit run app.py
```

## Deployment

Deploy `app.py` on Streamlit Community Cloud using this folder as the app root. Keep the public demo repository free of private CMS source, credentials, password hashes, and real sample data.
