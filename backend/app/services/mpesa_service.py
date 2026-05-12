import base64
import requests
from datetime import datetime
from flask import current_app


def _get_access_token():
    key    = current_app.config["MPESA_CONSUMER_KEY"]
    secret = current_app.config["MPESA_CONSUMER_SECRET"]
    env    = current_app.config["MPESA_ENV"]

    base_url = (
        "https://sandbox.safaricom.co.ke"
        if env == "sandbox"
        else "https://api.safaricom.co.ke"
    )

    resp = requests.get(
        f"{base_url}/oauth/v1/generate?grant_type=client_credentials",
        auth=(key, secret),
        timeout=10,
    )
    resp.raise_for_status()
    return resp.json()["access_token"], base_url


def _build_password(shortcode, passkey, timestamp):
    raw = f"{shortcode}{passkey}{timestamp}"
    return base64.b64encode(raw.encode()).decode()


def stk_push(phone: str, amount: int, ref: str) -> dict:
    """
    Trigger MPESA STK push.
    Phone should be in 07XXXXXXXX format — converted to 254XXXXXXXXX internally.
    Returns the Daraja API response dict.
    """
    try:
        token, base_url = _get_access_token()

        shortcode = current_app.config["MPESA_SHORTCODE"]
        passkey   = current_app.config["MPESA_PASSKEY"]
        callback  = current_app.config["MPESA_CALLBACK_URL"]
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        password  = _build_password(shortcode, passkey, timestamp)

        # Normalize phone: 07... → 2547...
        if phone.startswith("0"):
            phone = "254" + phone[1:]

        payload = {
            "BusinessShortCode": shortcode,
            "Password":          password,
            "Timestamp":         timestamp,
            "TransactionType":   "CustomerPayBillOnline",
            "Amount":            amount,
            "PartyA":            phone,
            "PartyB":            shortcode,
            "PhoneNumber":       phone,
            "CallBackURL":       callback,
            "AccountReference":  ref,
            "TransactionDesc":   f"TravelHub Payment {ref}",
        }

        resp = requests.post(
            f"{base_url}/mpesa/stkpush/v1/processrequest",
            json=payload,
            headers={"Authorization": f"Bearer {token}"},
            timeout=15,
        )
        resp.raise_for_status()
        return resp.json()

    except Exception as e:
        current_app.logger.error(f"MPESA STK push failed: {e}")
        return {"error": str(e)}


def handle_callback(data: dict) -> dict:
    """
    Parse MPESA callback payload.
    Returns dict with success flag, MpesaReceiptNumber, and CheckoutRequestID.
    """
    try:
        body    = data["Body"]["stkCallback"]
        code    = body["ResultCode"]
        checkout_id = body["CheckoutRequestID"]

        if code != 0:
            return {"success": False, "checkout_id": checkout_id, "reason": body.get("ResultDesc")}

        items = {
            item["Name"]: item.get("Value")
            for item in body["CallbackMetadata"]["Item"]
        }
        return {
            "success":     True,
            "checkout_id": checkout_id,
            "mpesa_ref":   items.get("MpesaReceiptNumber"),
            "amount":      items.get("Amount"),
            "phone":       items.get("PhoneNumber"),
        }
    except (KeyError, TypeError) as e:
        return {"success": False, "reason": f"Parse error: {e}"}