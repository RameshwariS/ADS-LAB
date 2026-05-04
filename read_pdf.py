import sys
try:
    from PyPDF2 import PdfReader
    reader = PdfReader(sys.argv[1])
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    print(text)
except ImportError:
    try:
        import fitz
        doc = fitz.open(sys.argv[1])
        text = ""
        for page in doc:
            text += page.get_text() + "\n"
        print(text)
    except ImportError:
        print("Neither PyPDF2 nor PyMuPDF is installed.")
