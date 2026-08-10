'use client';

export default function ShippingLabel({ data }) {
  const {
    company_header = 'SOCO',
    from = 'PT SOCIOLLA BELLA INDONESIA',
    brand_name = 'COSRX',
    koli_text = '1 of 1',
    product_name = 'Salicylic Acid Daily Gentle Cleanser',
    quantity = '45',
    total_weight = '9.53 kg / 21.02 lb',
    batch_no = 'CRA223',
    exp_date = 'EXP: 12-2028',
    barcode = '8809416471112',
  } = data || {};

  const barcodeUrl = `https://bwipjs-api.metafloor.com/?bcid=code128&text=${barcode}&includetext=false&scaleX=3&scaleY=2`;

  return (
    <div className="label-page print:break-inside-avoid print:w-[4in] print:h-[5.9in] print:overflow-hidden print:m-0 print:p-0">
      <div
        style={{
          width: '4in',
          height: '5.9in',
          backgroundColor: 'white',
          padding: '14px',
          boxSizing: 'border-box',
          fontFamily: "'Roboto', 'Inter', sans-serif",
          color: '#000',
        }}
      >
        <div
          style={{
            border: '2px solid #000',
            borderRadius: '8px',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* Company Header */}
          <div
            style={{
              height: '28px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              fontWeight: 700,
              fontSize: '13px',
              borderBottom: '1px solid #000',
            }}
          >
            {company_header}
          </div>

          {/* Data Rows */}
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <LabelRow label="FROM" value={from} />
            <LabelRow label="No. Koli" value={koli_text} />
            <LabelRow label="Brand Name" value={brand_name} />
            <LabelRow label="Product Name" value={product_name} flex={2} />
            <LabelRow label="Quantity" value={quantity} />
            <LabelRow label="Total Weight" value={total_weight} />
            <LabelRow label="Batch No." value={batch_no} />
            <LabelRow label="Expiration Date" value={exp_date} isLast={false} />
          </div>

          {/* Barcode Area */}
          <div
            style={{
              borderTop: '1px solid #000',
              padding: '12px 12px 14px 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={barcodeUrl}
              alt="Barcode"
              style={{ 
                maxWidth: '100%', 
                height: '65px', 
                objectFit: 'contain',
                display: 'block' 
              }}
            />
            <div
              style={{
                fontSize: '15px',
                fontWeight: 700,
                textAlign: 'center',
                letterSpacing: '0.12em',
                marginTop: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              {formatBarcode(barcode)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LabelRow({ label, value, flex = 1, isLast = false }) {
  return (
    <div
      style={{
        display: 'flex',
        flex: flex,
        borderBottom: '1px solid #000',
      }}
    >
      <div
        style={{
          width: '35%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRight: '1px solid #000',
          padding: '4px 8px',
          fontWeight: 700,
          fontSize: '12px',
          textAlign: 'center',
        }}
      >
        {label}
      </div>
      <div
        style={{
          width: '65%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4px 8px',
          fontWeight: 700,
          fontSize: '13px',
          textAlign: 'center',
          lineHeight: 1.3,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function formatBarcode(code) {
  if (!code) return '';
  const str = String(code);
  if (str.length === 13) {
    // EAN-13 format: X  XXXXXX  XXXXXX
    return `${str[0]} \u00A0 ${str.slice(1, 7)} \u00A0 ${str.slice(7)}`;
  }
  return str;
}
