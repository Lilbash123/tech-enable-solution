import { useState } from 'react';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';
import { useSupabaseClient, useUser } from '@supabase/auth-helpers-react';
import DashboardLayout from '../../components/DashboardLayout';

export async function getServerSideProps(ctx) {
  const supabase = createPagesServerClient(ctx);
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { redirect: { destination: '/login', permanent: false } };

  const { data: courses } = await supabase.from('courses').select('*').order('title');
  const { data: enrollments } = await supabase.from('enrollments').select('course_id, progress_pct').eq('user_id', session.user.id);

  return { props: { initialSession: session, courses: courses || [], enrollments: enrollments || [] } };
}

export default function Courses({ courses, enrollments: initialEnrollments }) {
  const supabase = useSupabaseClient();
  const user = useUser();
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const enrolledIds = enrollments.map(e => e.course_id);

  async function enroll(courseId) {
    const { data, error } = await supabase
      .from('enrollments')
      .insert({ user_id: user.id, course_id: courseId })
      .select()
      .single();
    if (!error) setEnrollments([...enrollments, data]);
  }

  return (
    <DashboardLayout active="courses">
      <h2 style={{ fontSize: '1.4rem' }}>Courses</h2>
      <div className="course-grid">
        {courses.map(c => {
          const enrolled = enrolledIds.includes(c.id);
          return (
            <div key={c.id} className="course-card">
              <div style={{ fontSize: '1.8rem' }}>{c.icon}</div>
              <h4 style={{ margin: '8px 0 4px' }}>{c.title}</h4>
              <p style={{ fontSize: '.82rem', color: 'var(--text-soft)' }}>{c.weeks}</p>
              <p style={{ fontSize: '.9rem', margin: '8px 0 12px' }}>
                {enrolled ? `${enrollments.find(e => e.course_id === c.id).progress_pct}% complete` : `₦${c.price_ngn?.toLocaleString()}`}
              </p>
              <button
                className={`btn btn-block ${enrolled ? 'btn-ghost' : 'btn-primary'}`}
                disabled={enrolled}
                onClick={() => enroll(c.id)}
              >
                {enrolled ? 'Enrolled' : 'Enroll Now'}
              </button>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
