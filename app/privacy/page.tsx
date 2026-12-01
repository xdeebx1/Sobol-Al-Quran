import { PageLayout, PageHeader } from '@/components/page-layout';
import { Shield } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <PageLayout>
      <PageHeader
        title="سياسة الخصوصية"
        subtitle="نوضح هنا بدقة ما يُحفظ وما يُرسل"
        icon={<Shield className="w-8 h-8 text-accent" />}
      />
      <div className="w-full px-4 py-12 lg:px-8 lg:py-16">
        <div className="prose prose-sm w-full space-y-8 font-cairo leading-relaxed text-muted-foreground">
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">لا حسابات ولا تسجيل</h2>
              <p>لا يتطلب موقع سُبُل إنشاء حساب، ولا نجمع اسمك أو بريدك أو موقعك الجغرافي، ولا نبيع بياناتك لأي طرف.</p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">ما يُحفظ على جهازك</h2>
              <p>تُحفظ بعض الإعدادات داخل متصفحك فقط (التخزين المحلي)، مثل عدّاد السبحة، والتلاوات والإذاعات المفضلة، وقوائم التشغيل، وحجم مشغّل الصوت. لا تُرسل هذه البيانات إلى خادمنا، ويمكنك حذفها بمسح بيانات الموقع من المتصفح.</p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">التلاوات والبث الإذاعي</h2>
              <p>
                تُشغَّل التلاوات وقائمة محطات الإذاعة من MP3Quran، وعند التشغيل يتصل متصفحك مباشرةً بخادمهم. قد يسجل المزوّد عنوان IP وبيانات الاتصال وفقًا لسياساته؛ ولا يخزن موقع سُبُل التسجيلات الصوتية.
              </p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">المساعد الذكي</h2>
              <p>
                عند استخدام المساعد الإسلامي، تُرسل الرسائل وسياق المحادثة المحدود إلى Google Gemini لتوليد الرد. لا يحفظ موقع سُبُل المحادثة على الخادم أو في التخزين المحلي للمتصفح، ويطلب من واجهة Gemini عدم تخزين التفاعل؛ وتظل معالجة Google للبيانات خاضعة لشروطها وسياسة حساب المطور، وقد تختلف بحسب فئة الاستخدام. لا تُدخل بيانات شخصية أو حساسة.
              </p>
              <p className="mt-2">
                عند السؤال عن آية، قد يُرسل مصطلح بحث محدود إلى AlQuran.cloud لاسترجاع النص والمرجع. وتُحمّل صفحة الحديث نصوص الأحاديث من مصدر مفتوح عبر خادم الموقع؛ لا يُرسل إليها نص البحث الذي تكتبه. وعند طلب توثيق حديث بمرجع محدد عبر المساعد، قد يُرسل اسم المجموعة ورقم الحديث إلى Sunnah.com إذا أُعد مفتاح الخدمة الاختياري على الخادم. لا تُرسل مفاتيح API إلى المتصفح.
              </p>
            </section>
            <section>
              <h2 className="font-kufi text-xl font-bold text-primary mb-3">التواصل</h2>
              <p>لأي استفسار عن الخصوصية يمكنك التواصل مع مطوّر الموقع عبر صفحة المطوّر.</p>
            </section>
        </div>
      </div>
    </PageLayout>
  );
}
