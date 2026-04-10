-- ============================================================
-- AktenKompass — Seed Data
-- Run after schema.sql
-- ============================================================

-- ============================================================
-- COMPANIES (Swiss + European providers)
-- ============================================================
INSERT INTO public.companies (name, category, street, city, postal_code, country, website, complaint_email, is_verified) VALUES

-- Telecom
('Swisscom AG',          'telecom', 'Alte Tiefenaustrasse 6', 'Bern',   '3048', 'Switzerland', 'https://www.swisscom.ch',  'kundendienst@swisscom.com',  TRUE),
('Sunrise Communications AG', 'telecom', 'Thurgauerstrasse 101b', 'Zürich', '8152', 'Switzerland', 'https://www.sunrise.ch', 'service@sunrise.net', TRUE),
('Salt Mobile SA',       'telecom', 'Rue du Caudray 4',      'Genève', '1020', 'Switzerland', 'https://www.salt.ch',      'support@salt.ch',            TRUE),
('M-Budget Mobile',      'telecom', 'Limmatstrasse 152',     'Zürich', '8031', 'Switzerland', 'https://www.m-budget.ch',  NULL,                         FALSE),
('Quickline AG',         'telecom', 'Güterstrasse 1',        'Olten',  '4600', 'Switzerland', 'https://www.quickline.ch', 'service@quickline.ch',       TRUE),

-- Banks
('UBS Switzerland AG',   'bank',    'Bahnhofstrasse 45',     'Zürich', '8001', 'Switzerland', 'https://www.ubs.com',      'clientinfo@ubs.com',         TRUE),
('Credit Suisse (now UBS)', 'bank', 'Paradeplatz 8',         'Zürich', '8001', 'Switzerland', 'https://www.credit-suisse.com', NULL,                    TRUE),
('PostFinance AG',       'bank',    'Mingerstrasse 20',      'Bern',   '3030', 'Switzerland', 'https://www.postfinance.ch', 'info@postfinance.ch',       TRUE),
('Raiffeisen Schweiz',   'bank',    'Raiffeisenplatz',       'St. Gallen', '9001', 'Switzerland', 'https://www.raiffeisen.ch', NULL,                    TRUE),
('Zürcher Kantonalbank (ZKB)', 'bank', 'Bahnhofstrasse 9',   'Zürich', '8001', 'Switzerland', 'https://www.zkb.ch',       NULL,                         TRUE),
('Migros Bank AG',       'bank',    'Seidengasse 12',        'Zürich', '8023', 'Switzerland', 'https://www.migrosbank.ch', NULL,                        FALSE),

-- Insurance
('AXA Versicherungen AG','insurance','General-Guisan-Strasse 40','Winterthur','8401','Switzerland','https://www.axa.ch','kundenservice@axa.ch',         TRUE),
('CSS Versicherung AG',  'insurance','Tribschenstrasse 21',   'Luzern', '6002', 'Switzerland', 'https://www.css.ch',       'service@css.ch',             TRUE),
('Helsana AG',           'insurance','Zürichstrasse 130',     'Dübendorf','8600','Switzerland', 'https://www.helsana.ch',   'info@helsana.ch',            TRUE),
('Zurich Insurance Group','insurance','Mythenquai 2',         'Zürich', '8002', 'Switzerland', 'https://www.zurich.com',   'service@zurich.ch',          TRUE),
('Allianz Suisse',       'insurance','Bleicherweg 19',        'Zürich', '8022', 'Switzerland', 'https://www.allianz.ch',   'info@allianz.ch',            TRUE),
('Sanitas Krankenversicherung','insurance','Jägergasse 3',    'Zürich', '8004', 'Switzerland', 'https://www.sanitas.com',  'service@sanitas.com',        TRUE),
('Visana AG',            'insurance','Weltpoststrasse 19',    'Bern',   '3015', 'Switzerland', 'https://www.visana.ch',    'info@visana.ch',             TRUE),

-- Retail / E-Commerce
('Digitec Galaxus AG',   'retail',  'Pfingstweidstrasse 60b','Zürich', '8005', 'Switzerland', 'https://www.galaxus.ch',   'service@galaxus.ch',         TRUE),
('Migros Genossenschaft','retail',  'Limmatstrasse 152',     'Zürich', '8031', 'Switzerland', 'https://www.migros.ch',    NULL,                         TRUE),
('Coop',                 'retail',  'Thiersteinerallee 12',  'Basel',  '4002', 'Switzerland', 'https://www.coop.ch',      NULL,                         TRUE),
('Manor AG',             'retail',  'Rebgasse 27',           'Basel',  '4058', 'Switzerland', 'https://www.manor.ch',     'service@manor.ch',           FALSE),

-- Utilities / Energy
('EWZ (Elektrizitätswerk der Stadt Zürich)', 'utility', 'Tramstrasse 35', 'Zürich', '8050', 'Switzerland', 'https://www.ewz.ch', 'info@ewz.ch', TRUE),
('BKW AG',               'utility', 'Viktoriaplatz 2',       'Bern',   '3000', 'Switzerland', 'https://www.bkw.ch',       'info@bkw.ch',                TRUE),
('Romande Energie',      'utility', 'Rue de Lausanne 53',    'Morges', '1110', 'Switzerland', 'https://www.romande-energie.ch', NULL,                   FALSE),

-- Healthcare / Other
('Apotheke zur Rose',    'other',   'Mühlentalstrasse 10',   'Frenkendorf','4402','Switzerland','https://www.zurrose.ch',  'service@zurrose.ch',         FALSE),
('Comparis AG',          'other',   'Birmensdorferstrasse 108','Zürich','8003','Switzerland',  'https://www.comparis.ch',  NULL,                         FALSE);


-- ============================================================
-- ACTION TEMPLATES
-- ============================================================
INSERT INTO public.action_templates
  (slug, name_de, name_en, category, subject_de, subject_en, body_de, body_en, sort_order) VALUES

-- 1. CONTRACT CANCELLATION
(
  'contract_cancellation',
  'Vertragskündigung',
  'Contract Cancellation',
  'cancellation',
  'Kündigung meines Vertrages – Kundennummer [KUNDENNUMMER]',
  'Cancellation of My Contract – Customer No. [CUSTOMER_NUMBER]',
  E'Sehr geehrte Damen und Herren,\n\nhiermit kündige ich meinen Vertrag bei Ihrem Unternehmen fristgerecht zum nächstmöglichen Zeitpunkt.\n\nBitte bestätigen Sie mir die Kündigung schriftlich sowie das genaue Kündigungsdatum.\n\nSollte es noch offene Punkte oder Unterlagen geben, stehe ich Ihnen gerne zur Verfügung.\n\nIch bitte Sie, alle meine persönlichen Daten nach Vertragsende gemäss den gesetzlichen Vorgaben zu löschen.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nI hereby give notice to cancel my contract with your company at the earliest possible date in accordance with the applicable notice period.\n\nPlease confirm the cancellation in writing along with the exact termination date.\n\nShould you require any further information or documents, please do not hesitate to contact me.\n\nI also request that all my personal data be deleted upon contract termination in accordance with applicable law.\n\nYours sincerely,',
  10
),

-- 2. SUBSCRIPTION CANCELLATION
(
  'subscription_cancellation',
  'Abo-Kündigung',
  'Subscription Cancellation',
  'cancellation',
  'Kündigung meines Abonnements – [ABONUMMER]',
  'Cancellation of My Subscription – [SUBSCRIPTION_ID]',
  E'Sehr geehrte Damen und Herren,\n\nhiermit kündige ich mein Abonnement bei Ihrem Unternehmen mit sofortiger Wirkung, spätestens jedoch zum nächstmöglichen Zeitpunkt gemäss den vertraglichen Bedingungen.\n\nIch bitte Sie, die Kündigung schriftlich zu bestätigen und keine weiteren Zahlungen einzuziehen.\n\nFalls bereits Zahlungen für zukünftige Zeiträume getätigt wurden, bitte ich um eine entsprechende Rückerstattung.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nI hereby cancel my subscription with your company with immediate effect, or at the earliest possible date as per the contractual terms.\n\nPlease confirm the cancellation in writing and ensure no further charges are made.\n\nShould any payments have already been collected for future periods, I kindly request a refund.\n\nYours sincerely,',
  20
),

-- 3. COMPLAINT
(
  'complaint',
  'Beschwerde',
  'Formal Complaint',
  'complaint',
  'Formelle Beschwerde – Betreff: [BETREFF]',
  'Formal Complaint – Re: [SUBJECT]',
  E'Sehr geehrte Damen und Herren,\n\nmit diesem Schreiben möchte ich eine formelle Beschwerde über [PROBLEMBESCHREIBUNG] einreichen.\n\nAm [DATUM] ist Folgendes passiert: [SACHVERHALT]\n\nDiese Situation hat mir Unannehmlichkeiten / Schaden verursacht und entspricht nicht den Leistungen, die ich als Kunde erwarten darf.\n\nIch erwarte von Ihnen folgende Massnahmen:\n- Eine schriftliche Stellungnahme innerhalb von 10 Arbeitstagen\n- Eine Lösung des Problems\n- Falls zutreffend: eine Entschädigung\n\nSollte ich innerhalb dieser Frist keine zufriedenstellende Antwort erhalten, behalte ich mir vor, weitere Schritte einzuleiten.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nI am writing to file a formal complaint regarding [DESCRIPTION OF ISSUE].\n\nOn [DATE], the following occurred: [DESCRIPTION OF EVENTS]\n\nThis situation has caused me inconvenience and does not meet the standard of service I am entitled to expect as a customer.\n\nI request the following:\n- A written response within 10 business days\n- A satisfactory resolution to the matter\n- Where applicable, appropriate compensation\n\nIf I do not receive a satisfactory response within this timeframe, I reserve the right to escalate this matter further.\n\nYours sincerely,',
  30
),

-- 4. REFUND REQUEST
(
  'refund_request',
  'Rückerstattungsantrag',
  'Refund Request',
  'refund',
  'Antrag auf Rückerstattung – Bestellnummer [BESTELLNUMMER]',
  'Refund Request – Order No. [ORDER_NUMBER]',
  E'Sehr geehrte Damen und Herren,\n\nhiermit beantrage ich die Rückerstattung des Betrages von CHF [BETRAG] im Zusammenhang mit [GRUND DER RÜCKERSTATTUNG].\n\nDie entsprechende Zahlung erfolgte am [DATUM] mit der Referenz [REFERENZ].\n\nBitte überweisen Sie den Betrag auf folgendes Konto: [KONTODATEN]\noder veranlassen Sie die Rückbuchung auf das ursprünglich belastete Zahlungsmittel.\n\nIch bitte Sie, die Rückerstattung innerhalb von 14 Tagen vorzunehmen und mir eine Bestätigung zukommen zu lassen.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nI am writing to request a refund of CHF [AMOUNT] in connection with [REASON FOR REFUND].\n\nThe payment was made on [DATE] with reference number [REFERENCE].\n\nPlease transfer the amount to the following account: [ACCOUNT DETAILS]\nor credit the original payment method used.\n\nI kindly ask that the refund be processed within 14 days and that I receive written confirmation.\n\nYours sincerely,',
  40
),

-- 5. SUPPORT INQUIRY
(
  'support_inquiry',
  'Supportanfrage / Klärungsbedarf',
  'Support Inquiry / Request for Clarification',
  'inquiry',
  'Anfrage zur Klärung – Betreff: [BETREFF]',
  'Request for Clarification – Re: [SUBJECT]',
  E'Sehr geehrte Damen und Herren,\n\nich wende mich an Sie mit einer Frage bzw. einem Klärungsbedarf bezüglich [BETREFF].\n\nFolgendes ist unklar bzw. klärungsbedürftig:\n[BESCHREIBUNG]\n\nIch bitte Sie, mir dazu schriftlich Auskunft zu geben. Sollten Sie weitere Unterlagen oder Informationen von mir benötigen, stehe ich gerne zur Verfügung.\n\nIch bitte um eine Rückmeldung innerhalb von 7 Werktagen.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nI am writing to request clarification regarding [SUBJECT].\n\nThe following point(s) require clarification:\n[DESCRIPTION]\n\nI would appreciate a written response. Should you require any further documents or information from me, please do not hesitate to ask.\n\nI would appreciate a reply within 7 business days.\n\nYours sincerely,',
  50
),

-- 6. DATA DELETION REQUEST (GDPR / DSG)
(
  'data_deletion',
  'Antrag auf Datenlöschung (DSGVO/DSG)',
  'Data Deletion Request (GDPR/DSG)',
  'legal',
  'Antrag auf Löschung meiner personenbezogenen Daten',
  'Request for Erasure of Personal Data',
  E'Sehr geehrte Damen und Herren,\n\ngemäss Art. 17 DSGVO / Art. 32 DSG beantrage ich hiermit die vollständige Löschung aller meiner personenbezogenen Daten, die Sie in Ihren Systemen gespeichert haben.\n\nMeine Daten:\n- Name: [NAME]\n- E-Mail: [EMAIL]\n- Kundennummer (falls vorhanden): [KUNDENNUMMER]\n\nIch bitte Sie, mir innerhalb von 30 Tagen schriftlich zu bestätigen, dass meine Daten gelöscht wurden und mir eine vollständige Liste der gelöschten Datenkategorien zuzusenden.\n\nSollten Sie die Löschung ablehnen, bitte ich um eine schriftliche Begründung unter Angabe der gesetzlichen Grundlage.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nPursuant to Art. 17 GDPR / Art. 32 DSG (Swiss Federal Act on Data Protection), I hereby request the complete erasure of all personal data you hold about me.\n\nMy details:\n- Name: [NAME]\n- Email: [EMAIL]\n- Customer number (if applicable): [CUSTOMER_NUMBER]\n\nPlease confirm in writing within 30 days that my data has been erased, including a list of all data categories deleted.\n\nIf you decline this request, please provide written justification with the applicable legal basis.\n\nYours sincerely,',
  60
),

-- 7. DISPUTE A CHARGE
(
  'dispute_charge',
  'Bestreitung einer Abbuchung',
  'Dispute a Charge',
  'complaint',
  'Widerspruch gegen Abbuchung vom [DATUM] – Betrag CHF [BETRAG]',
  'Dispute of Charge dated [DATE] – Amount CHF [AMOUNT]',
  E'Sehr geehrte Damen und Herren,\n\nauf meinem Konto / meiner Rechnung ist am [DATUM] eine Abbuchung über CHF [BETRAG] mit der Beschreibung "[BUCHUNGSTEXT]" erschienen, die ich ausdrücklich bestreite.\n\nBegründung: [BEGRÜNDUNG]\n\nIch fordere Sie auf, diese Abbuchung unverzüglich zu stornieren und den Betrag zurückzubuchen. Bitte bestätigen Sie mir die Stornierung schriftlich innerhalb von 5 Werktagen.\n\nSollte die Abbuchung nicht fristgerecht storniert werden, behalte ich mir rechtliche Schritte vor.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nI am writing to formally dispute a charge of CHF [AMOUNT] that appeared on my account/invoice on [DATE] described as "[DESCRIPTION]".\n\nReason for dispute: [REASON]\n\nI request that this charge be reversed immediately. Please confirm the reversal in writing within 5 business days.\n\nFailure to process this reversal in a timely manner may result in further escalation.\n\nYours sincerely,',
  70
),

-- 8. REPLY TO COMPANY (general)
(
  'reply_general',
  'Allgemeine Antwort an Unternehmen',
  'General Reply to Company',
  'reply',
  'Antwort auf Ihr Schreiben vom [DATUM]',
  'Response to Your Letter dated [DATE]',
  E'Sehr geehrte Damen und Herren,\n\nvielen Dank für Ihr Schreiben vom [DATUM] bezüglich [BETREFF].\n\n[ANTWORTTEXT]\n\nFür Rückfragen stehe ich Ihnen unter den oben angegebenen Kontaktdaten zur Verfügung.\n\nMit freundlichen Grüssen',
  E'Dear Sir or Madam,\n\nThank you for your letter dated [DATE] regarding [SUBJECT].\n\n[RESPONSE TEXT]\n\nShould you have any questions, please do not hesitate to contact me using the details above.\n\nYours sincerely,',
  80
);
