"""Generate analytics PDF report."""
from __future__ import annotations

from io import BytesIO
from datetime import datetime, timezone

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from .services import temperature_trends, ml_temperature_forecast


def build_pdf(region: str | None = None) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    title = Paragraph(
        "<b>Climate Analytics Report</b><br/>Historical Weather Big Data Summary",
        styles["Title"],
    )
    story.append(title)
    story.append(Paragraph(f"Generated UTC: {datetime.now(timezone.utc).isoformat()}", styles["Normal"]))
    story.append(Spacer(1, 12))

    tt = temperature_trends(region, None, None)
    series = tt.get("series", []) or []
    last = series[-5:] if series else []
    if not last:
        story.append(Paragraph("Insufficient data for table (run data pipeline).", styles["Normal"]))
    else:
        data = [["Year", "Avg °C", "Max °C", "Min °C"]]
        for row in last:
            data.append(
                [
                    str(row.get("year", "")),
                    f"{float(row.get('avg_temp_c') or 0):.2f}",
                    f"{float(row.get('avg_max_c') or 0):.2f}",
                    f"{float(row.get('avg_min_c') or 0):.2f}",
                ]
            )
        t = Table(data)
        t.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e3a5f")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
                    ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ]
            )
        )
        story.append(Paragraph("<b>Recent temperature trend (yearly)</b>", styles["Heading2"]))
        story.append(t)
        story.append(Spacer(1, 16))

    ml = ml_temperature_forecast(5)
    fc = ml.get("forecast", [])
    fdata = [["Year", "Predicted avg °C"]]
    for row in fc:
        fdata.append([str(row["year"]), f"{row['predicted_avg_temp_c']:.3f}"])
    ft = Table(fdata)
    ft.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.25, colors.grey)]))
    story.append(Paragraph("<b>AI forecast (linear regression)</b>", styles["Heading2"]))
    story.append(ft)

    doc.build(story)
    return buf.getvalue()
