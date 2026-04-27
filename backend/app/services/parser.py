import json
import re

def parse_llm_output(text: str):
    if not text:
        return {"error": "No response"}

    try:
        text = re.sub(r"```json|```", "", text)
        match = re.search(r"\{.*\}", text, re.DOTALL)

        if match:
            return json.loads(match.group(0))

        return {"error": "No JSON found"}

    except:
        return {"error": "Invalid JSON"}