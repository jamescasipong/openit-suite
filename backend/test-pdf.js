import jsPDF from 'jspdf';

console.log('Testing jsPDF...');

try {
  const doc = new jsPDF();
  doc.text('Hello World!', 20, 20);
  const pdfDataUri = doc.output('datauristring');
  console.log('PDF generated successfully!');
  console.log('Data URI length:', pdfDataUri.length);
  console.log('Data URI preview:', pdfDataUri.substring(0, 100) + '...');
} catch (error) {
  console.error('Error generating PDF:', error);
}
