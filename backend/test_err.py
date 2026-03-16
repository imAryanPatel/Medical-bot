import sys
import traceback
import os
sys.path.append('.')

with open("error_log.txt", "w") as f:
    try:
        from gemini_service import generate_healthcare_response
        res = generate_healthcare_response("Age: 30", [], "I have a headache")
        f.write(res)
    except Exception as e:
        f.write("Caught top level exception:\n")
        f.write(traceback.format_exc())
