import { PageLayout, PageHeader } from '@/components/page-layout';
import { FileText } from 'lucide-react';

export default function TermsPage() {
  return (
    <PageLayout>
      <PageHeader
        title="الشروط والأحكام"
        subtitle="الشروط الخاصة باستخدام موقع سُبُل"
        icon={<FileText className="w-8 h-8 text-accent" />}
      />
      <div className="w-full px-4 py-12 lg:px-8 lg:py-16">
        <div className="w-full space-y-8 font-cairo leading-relaxed text-muted-foreground">
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">استخدام الموقع</h2>
              <p>موقع سُبُل خدمة مجانية مخصصة لخدمة الأمة الإسلامية. يُمنع استخدام الموقع لأي أغراض غير مشروعة أو مخالفة للشريعة الإسلامية.</p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">المحتوى</h2>
              <p>يعتمد الموقع على مصادر خارجية مفتوحة للقرآن والحديث والإذاعة (مثل MP3Quran وAlQuran.cloud)، ونبذل جهدنا في عرضها بدقة، لكن قد تحتوي على أخطاء أو نقص. للتأكد، ارجع إلى المصحف المطبوع وكتب الحديث المعتمدة.</p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">المسؤولية</h2>
              <p>لا يتحمل موقع سُبُل أي مسؤولية عن أي ضرر ناتج عن استخدام الموقع أو الاعتماد على محتواه. يُنصح المستخدم بالرجوع لأهل العلم في المسائل الشرعية.</p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">التعديلات</h2>
              <p>نحتفظ بحق تعديل هذه الشروط في أي وقت، وتسري التعديلات من تاريخ نشرها في هذه الصفحة.</p>
            </section>
        </div>
      </div>
    </PageLayout>
  );
}
