# -*- coding: utf-8 -*-
"""
Script untuk menghasilkan dokumen Word (.docx) Analisis Project Quality Management
pada Proyek DEL-MediCare (Sistem Informasi Layanan Klinik dan Pelaporan Sakit Mahasiswa IT Del).
Sesuai format: Font 12 pt, 1.5 Spacing, Justify (Rata Kanan-Kiri), dan Screenshot Callout Placeholders.
"""

import os
import zipfile
import html

def escape_xml(text):
    if text is None:
        return ""
    return (str(text)
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
            .replace("'", "&apos;"))

class DocxBuilder:
    def __init__(self):
        self.body_elements = []
        self.font_name = "Times New Roman"
        
    def add_title(self, text, subtitle=None, meta_info=None):
        xml = []
        # Main Title
        xml.append(f"""
        <w:p>
          <w:pPr>
            <w:jc w:val="center"/>
            <w:spacing w:before="240" w:after="120" w:line="360" w:lineRule="auto"/>
          </w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
              <w:b/>
              <w:sz w:val="32"/>
              <w:color w:val="0F4C81"/>
            </w:rPr>
            <w:t>{escape_xml(text)}</w:t>
          </w:r>
        </w:p>
        """)
        
        if subtitle:
            xml.append(f"""
            <w:p>
              <w:pPr>
                <w:jc w:val="center"/>
                <w:spacing w:before="60" w:after="240" w:line="360" w:lineRule="auto"/>
              </w:pPr>
              <w:r>
                <w:rPr>
                  <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                  <w:b/>
                  <w:i/>
                  <w:sz w:val="26"/>
                  <w:color w:val="2C5282"/>
                </w:rPr>
                <w:t>{escape_xml(subtitle)}</w:t>
              </w:r>
            </w:p>
            """)
            
        if meta_info:
            for line in meta_info:
                xml.append(f"""
                <w:p>
                  <w:pPr>
                    <w:jc w:val="center"/>
                    <w:spacing w:before="0" w:after="60" w:line="300" w:lineRule="auto"/>
                  </w:pPr>
                  <w:r>
                    <w:rPr>
                      <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                      <w:sz w:val="22"/>
                      <w:color w:val="4A5568"/>
                    </w:rPr>
                    <w:t>{escape_xml(line)}</w:t>
                  </w:r>
                </w:p>
                """)
                
        # Separator Line
        xml.append("""
        <w:p>
          <w:pPr>
            <w:pBdr>
              <w:bottom w:val="single" w:sz="18" w:space="8" w:color="0F4C81"/>
            </w:pBdr>
            <w:spacing w:before="120" w:after="360"/>
          </w:pPr>
        </w:p>
        """)
        self.body_elements.append("".join(xml))

    def add_heading1(self, text):
        xml = f"""
        <w:p>
          <w:pPr>
            <w:keepNext/>
            <w:spacing w:before="360" w:after="160" w:line="360" w:lineRule="auto"/>
            <w:pBdr>
              <w:left w:val="single" w:sz="24" w:space="8" w:color="0F4C81"/>
            </w:pBdr>
            <w:shd w:val="clear" w:color="auto" w:fill="EDF2F7"/>
          </w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
              <w:b/>
              <w:sz w:val="28"/>
              <w:color w:val="0F4C81"/>
            </w:rPr>
            <w:t>  {escape_xml(text)}</w:t>
          </w:r>
        </w:p>
        """
        self.body_elements.append(xml)

    def add_heading2(self, text):
        xml = f"""
        <w:p>
          <w:pPr>
            <w:keepNext/>
            <w:spacing w:before="260" w:after="120" w:line="360" w:lineRule="auto"/>
          </w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
              <w:b/>
              <w:sz w:val="26"/>
              <w:color w:val="1A365D"/>
            </w:rPr>
            <w:t>{escape_xml(text)}</w:t>
          </w:r>
        </w:p>
        """
        self.body_elements.append(xml)

    def add_heading3(self, text):
        xml = f"""
        <w:p>
          <w:pPr>
            <w:keepNext/>
            <w:spacing w:before="200" w:after="80" w:line="360" w:lineRule="auto"/>
          </w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
              <w:b/>
              <w:i/>
              <w:sz w:val="24"/>
              <w:color w:val="2D3748"/>
            </w:rPr>
            <w:t>{escape_xml(text)}</w:t>
          </w:r>
        </w:p>
        """
        self.body_elements.append(xml)

    def add_paragraph(self, text, bold_prefix=None, italic=False, bold=False):
        runs_xml = []
        if bold_prefix:
            runs_xml.append(f"""
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                <w:b/>
                <w:sz w:val="24"/>
              </w:rPr>
              <w:t xml:space="preserve">{escape_xml(bold_prefix)} </w:t>
            </w:r>
            """)
        
        rpr = []
        if bold:
            rpr.append("<w:b/>")
        if italic:
            rpr.append("<w:i/>")
        rpr_str = "".join(rpr)
        
        runs_xml.append(f"""
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
            <w:sz w:val="24"/>
            {rpr_str}
          </w:rPr>
          <w:t>{escape_xml(text)}</w:t>
        </w:r>
        """)

        xml = f"""
        <w:p>
          <w:pPr>
            <w:jc w:val="both"/>
            <w:spacing w:line="360" w:lineRule="auto" w:after="140"/>
          </w:pPr>
          {"".join(runs_xml)}
        </w:p>
        """
        self.body_elements.append(xml)

    def add_bullet(self, text, bold_prefix=None, level=0):
        runs_xml = []
        indent = 360 * (level + 1)
        hanging = 240
        
        runs_xml.append(f"""
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
            <w:sz w:val="24"/>
          </w:rPr>
          <w:t xml:space="preserve">&#8226;  </w:t>
        </w:r>
        """)
        
        if bold_prefix:
            runs_xml.append(f"""
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                <w:b/>
                <w:sz w:val="24"/>
              </w:rPr>
              <w:t xml:space="preserve">{escape_xml(bold_prefix)} </w:t>
            </w:r>
            """)
            
        runs_xml.append(f"""
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
            <w:sz w:val="24"/>
          </w:rPr>
          <w:t>{escape_xml(text)}</w:t>
        </w:r>
        """)

        xml = f"""
        <w:p>
          <w:pPr>
            <w:jc w:val="both"/>
            <w:ind w:left="{indent}" w:hanging="{hanging}"/>
            <w:spacing w:line="360" w:lineRule="auto" w:after="100"/>
          </w:pPr>
          {"".join(runs_xml)}
        </w:p>
        """
        self.body_elements.append(xml)

    def add_table(self, headers, rows, col_widths=None):
        xml = []
        xml.append("""
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="9360" w:type="dxa"/>
            <w:jc w:val="center"/>
            <w:tblBorders>
              <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E0"/>
              <w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E0"/>
              <w:bottom w:val="single" w:sz="8" w:space="0" w:color="A0AEC0"/>
              <w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E0"/>
              <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
              <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
            </w:tblBorders>
            <w:tblCellMar>
              <w:top w:w="120" w:type="dxa"/>
              <w:left w:w="140" w:type="dxa"/>
              <w:bottom w:w="120" w:type="dxa"/>
              <w:right w:w="140" w:type="dxa"/>
            </w:tblCellMar>
          </w:tblPr>
        """)
        
        # Header Row
        xml.append("""
        <w:tr>
          <w:trPr>
            <w:tblHeader/>
            <w:cantSplit/>
          </w:trPr>
        """)
        for idx, h in enumerate(headers):
            w_dxa = col_widths[idx] if col_widths and idx < len(col_widths) else 2000
            xml.append(f"""
            <w:tc>
              <w:tcPr>
                <w:tcW w:w="{w_dxa}" w:type="dxa"/>
                <w:shd w:val="clear" w:color="auto" w:fill="0F4C81"/>
                <w:vAlign w:val="center"/>
              </w:tcPr>
              <w:p>
                <w:pPr>
                  <w:jc w:val="center"/>
                  <w:spacing w:line="240" w:lineRule="auto" w:before="60" w:after="60"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:b/>
                    <w:sz w:val="22"/>
                    <w:color w:val="FFFFFF"/>
                  </w:rPr>
                  <w:t>{escape_xml(h)}</w:t>
                </w:r>
              </w:p>
            </w:tc>
            """)
        xml.append("</w:tr>")
        
        # Data Rows
        for r_idx, row in enumerate(rows):
            bg_color = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
            xml.append("""
            <w:tr>
              <w:trPr>
                <w:cantSplit/>
              </w:trPr>
            """)
            for c_idx, cell in enumerate(row):
                w_dxa = col_widths[c_idx] if col_widths and c_idx < len(col_widths) else 2000
                align = "left"
                if c_idx == 0 and len(cell) < 10:
                    align = "center"
                xml.append(f"""
                <w:tc>
                  <w:tcPr>
                    <w:tcW w:w="{w_dxa}" w:type="dxa"/>
                    <w:shd w:val="clear" w:color="auto" w:fill="{bg_color}"/>
                    <w:vAlign w:val="center"/>
                  </w:tcPr>
                  <w:p>
                    <w:pPr>
                      <w:jc w:val="{align}"/>
                      <w:spacing w:line="260" w:lineRule="auto" w:before="40" w:after="40"/>
                    </w:pPr>
                    <w:r>
                      <w:rPr>
                        <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                        <w:sz w:val="21"/>
                        <w:color w:val="2D3748"/>
                      </w:rPr>
                      <w:t>{escape_xml(cell)}</w:t>
                    </w:r>
                  </w:p>
                </w:tc>
                """)
            xml.append("</w:tr>")
            
        xml.append("</w:tbl>")
        xml.append("""
        <w:p>
          <w:pPr>
            <w:spacing w:after="180"/>
          </w:pPr>
        </w:p>
        """)
        self.body_elements.append("".join(xml))

    def add_screenshot_placeholder(self, box_id, title, target_to_screenshot, guide_instructions, proof_explanation):
        """
        Menyisipkan placeholder khusus untuk tempat screenshot yang rapi dan elegan.
        """
        xml = f"""
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="9360" w:type="dxa"/>
            <w:jc w:val="center"/>
            <w:tblBorders>
              <w:top w:val="single" w:sz="16" w:space="0" w:color="0F4C81"/>
              <w:left w:val="single" w:sz="16" w:space="0" w:color="0F4C81"/>
              <w:bottom w:val="single" w:sz="16" w:space="0" w:color="0F4C81"/>
              <w:right w:val="single" w:sz="16" w:space="0" w:color="0F4C81"/>
            </w:tblBorders>
            <w:tblCellMar>
              <w:top w:w="160" w:type="dxa"/>
              <w:left w:w="200" w:type="dxa"/>
              <w:bottom w:w="160" w:type="dxa"/>
              <w:right w:w="200" w:type="dxa"/>
            </w:tblCellMar>
          </w:tblPr>
          
          <!-- Header Bar Box -->
          <w:tr>
            <w:trPr>
              <w:cantSplit/>
            </w:trPr>
            <w:tc>
              <w:tcPr>
                <w:tcW w:w="9360" w:type="dxa"/>
                <w:shd w:val="clear" w:color="auto" w:fill="0F4C81"/>
              </w:tcPr>
              <w:p>
                <w:pPr>
                  <w:jc w:val="center"/>
                  <w:spacing w:before="60" w:after="60"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:b/>
                    <w:sz w:val="22"/>
                    <w:color w:val="FFFFFF"/>
                  </w:rPr>
                  <w:t>KOTAK BUKTI SCREENSHOT {escape_xml(box_id)}: {escape_xml(title.upper())}</w:t>
                </w:r>
              </w:p>
            </w:tc>
          </w:tr>
          
          <!-- Petunjuk Content -->
          <w:tr>
            <w:trPr>
              <w:cantSplit/>
            </w:trPr>
            <w:tc>
              <w:tcPr>
                <w:tcW w:w="9360" w:type="dxa"/>
                <w:shd w:val="clear" w:color="auto" w:fill="F7FAFC"/>
              </w:tcPr>
              
              <!-- Target -->
              <w:p>
                <w:pPr>
                  <w:jc w:val="left"/>
                  <w:spacing w:line="280" w:lineRule="auto" w:before="80" w:after="60"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:b/>
                    <w:sz w:val="21"/>
                    <w:color w:val="2B6CB0"/>
                  </w:rPr>
                  <w:t>[Objek / Tampilan yang Harus Di-Screenshot]: </w:t>
                </w:r>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:sz w:val="21"/>
                    <w:color w:val="1A202C"/>
                  </w:rPr>
                  <w:t>{escape_xml(target_to_screenshot)}</w:t>
                </w:r>
              </w:p>
              
              <!-- Guide -->
              <w:p>
                <w:pPr>
                  <w:jc w:val="both"/>
                  <w:spacing w:line="280" w:lineRule="auto" w:before="40" w:after="60"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:b/>
                    <w:sz w:val="21"/>
                    <w:color w:val="2B6CB0"/>
                  </w:rPr>
                  <w:t>[Langkah / Cara Pengambilan Gambar]: </w:t>
                </w:r>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:sz w:val="21"/>
                    <w:color w:val="2D3748"/>
                  </w:rPr>
                  <w:t>{escape_xml(guide_instructions)}</w:t>
                </w:r>
              </w:p>
              
              <!-- Proof Explanation -->
              <w:p>
                <w:pPr>
                  <w:jc w:val="both"/>
                  <w:spacing w:line="280" w:lineRule="auto" w:before="40" w:after="80"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:b/>
                    <w:sz w:val="21"/>
                    <w:color w:val="2B6CB0"/>
                  </w:rPr>
                  <w:t>[Fungsi Pembuktian Kualitas (Quality Conformance)]: </w:t>
                </w:r>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:sz w:val="21"/>
                    <w:color w:val="2D3748"/>
                  </w:rPr>
                  <w:t>{escape_xml(proof_explanation)}</w:t>
                </w:r>
              </w:p>
            </w:tc>
          </w:tr>
          
          <!-- Placeholder Area for Image Insertion -->
          <w:tr>
            <w:trPr>
              <w:cantSplit/>
            </w:trPr>
            <w:tc>
              <w:tcPr>
                <w:tcW w:w="9360" w:type="dxa"/>
                <w:shd w:val="clear" w:color="auto" w:fill="EDF2F7"/>
                <w:tcBorders>
                  <w:top w:val="dashed" w:sz="12" w:space="0" w:color="A0AEC0"/>
                </w:tcBorders>
                <w:vAlign w:val="center"/>
              </w:tcPr>
              
              <w:p>
                <w:pPr>
                  <w:jc w:val="center"/>
                  <w:spacing w:before="480" w:after="120"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:b/>
                    <w:sz w:val="24"/>
                    <w:color w:val="718096"/>
                  </w:rPr>
                  <w:t>--- TEMPELKAN (PASTE / INSERT PICTURE) SCREENSHOT DI SINI ---</w:t>
                </w:r>
              </w:p>
              
              <w:p>
                <w:pPr>
                  <w:jc w:val="center"/>
                  <w:spacing w:before="60" w:after="480"/>
                </w:pPr>
                <w:r>
                  <w:rPr>
                    <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
                    <w:i/>
                    <w:sz w:val="20"/>
                    <w:color w:val="A0AEC0"/>
                  </w:rPr>
                  <w:t>(Area Frame Proporsional: Lebar 14-16 cm, Tinggi disesuaikan dengan hasil tangkapan layar)</w:t>
                </w:r>
              </w:p>
            </w:tc>
          </w:tr>
        </w:tbl>
        
        <w:p>
          <w:pPr>
            <w:jc w:val="center"/>
            <w:spacing w:before="80" w:after="240"/>
          </w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
              <w:b/>
              <w:sz w:val="20"/>
              <w:color w:val="4A5568"/>
            </w:rPr>
            <w:t>Gambar Bukti {escape_xml(box_id)}: Tangkapan Layar Implementasi {escape_xml(title)}</w:t>
          </w:r>
        </w:p>
        """
        self.body_elements.append(xml)

    def add_page_break(self):
        xml = """
        <w:p>
          <w:r>
            <w:br w:type="page"/>
          </w:r>
        </w:p>
        """
        self.body_elements.append(xml)

    def build(self, output_path):
        content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>"""

        rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

        document_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
</Relationships>"""

        styles = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}" w:cs="{self.font_name}"/>
        <w:sz w:val="24"/>
        <w:szCs w:val="24"/>
        <w:lang w:val="id-ID"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto" w:after="140"/>
        <w:jc w:val="both"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
</w:styles>"""

        header_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr>
        <w:bottom w:val="single" w:sz="6" w:space="4" w:color="CBD5E0"/>
      </w:pBdr>
      <w:jc w:val="right"/>
      <w:spacing w:line="240" w:lineRule="auto" w:after="100"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
        <w:i/>
        <w:sz w:val="18"/>
        <w:color w:val="718096"/>
      </w:rPr>
      <w:t>DEL-MediCare: Analisis Project Quality Management (12S3103)</w:t>
    </w:r>
  </w:p>
</w:hdr>"""

        footer_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr>
        <w:top w:val="single" w:sz="6" w:space="4" w:color="CBD5E0"/>
      </w:pBdr>
      <w:jc w:val="center"/>
      <w:spacing w:line="240" w:lineRule="auto" w:before="100" w:after="0"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
        <w:sz w:val="18"/>
        <w:color w:val="718096"/>
      </w:rPr>
      <w:t>Halaman </w:t>
    </w:r>
    <w:fldSimple w:instr="PAGE"/>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="{self.font_name}" w:hAnsi="{self.font_name}"/>
        <w:sz w:val="18"/>
        <w:color w:val="718096"/>
      </w:rPr>
      <w:t> dari </w:t>
    </w:r>
    <w:fldSimple w:instr="NUMPAGES"/>
  </w:p>
</w:ftr>"""

        body_content = "".join(self.body_elements)
        
        # A4: 11906 x 16838 dxa. Margins: 1440 dxa (1 inch / 2.54 cm). Width available: 11906 - 2880 = 9026 (or ~9360 dxa)
        document_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    {body_content}
    <w:sectPr>
      <w:headerReference w:type="default" r:id="rId2"/>
      <w:footerReference w:type="default" r:id="rId3"/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>"""

        with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as z:
            z.writestr('[Content_Types].xml', content_types)
            z.writestr('_rels/.rels', rels)
            z.writestr('word/_rels/document.xml.rels', document_rels)
            z.writestr('word/styles.xml', styles)
            z.writestr('word/header1.xml', header_xml)
            z.writestr('word/footer1.xml', footer_xml)
            z.writestr('word/document.xml', document_xml)

        print(f"Berhasil menghasilkan dokumen Word: {output_path} (Ukuran: {os.path.getsize(output_path):,} bytes)")

print("DocxBuilder initialized successfully.")
