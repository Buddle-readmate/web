import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import RequireAuth from '@/components/layout/RequireAuth'
import CalendarPage from '@/pages/calendar/CalendarPage'
import HomePage from '@/pages/home/HomePage'
import MyPage from '@/pages/my/MyPage'
import SocialCallbackPage from '@/pages/oauth/SocialCallbackPage'
import OnboardingPage from '@/pages/onboarding/OnboardingPage'
import PolicyPage from '@/pages/policy/PolicyPage'
import RoomCreatePage from '@/pages/rooms/RoomCreatePage'
import RoomDetailPage from '@/pages/rooms/RoomDetailPage'
import RoomJoinPage from '@/pages/rooms/RoomJoinPage'
import RoomListPage from '@/pages/rooms/RoomListPage'
import StoryDetailPage from '@/pages/rooms/StoryDetailPage'
import BookDetailPage from '@/pages/search/BookDetailPage'
import SearchPage from '@/pages/search/SearchPage'
import ShelfBooksPage from '@/pages/shelf/ShelfBooksPage'
import ShelfListPage from '@/pages/shelf/ShelfListPage'
import ShelfBookDetailPage from '@/pages/shelf/ShelfBookDetailPage'
import ShelfPage from '@/pages/shelf/ShelfPage'
import SignupPage from '@/pages/signup/SignupPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/oauth/google/callback" element={<SocialCallbackPage provider="google" />} />
        <Route path="/oauth/kakao/callback" element={<SocialCallbackPage provider="kakao" />} />
        <Route path="/terms" element={<PolicyPage policyId="terms" />} />
        <Route path="/privacy" element={<PolicyPage policyId="privacy" />} />
        {/* 로그인해야 볼 수 있는 화면 */}
        <Route element={<RequireAuth />}>
          <Route path="/search" element={<SearchPage />} />
          <Route path="/books/:bookId" element={<BookDetailPage />} />
          <Route path="/shelf/:bookId" element={<ShelfBookDetailPage />} />
          {/* 하단 탭바가 있는 메인 탭 화면 */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shelf" element={<ShelfPage />} />
            <Route path="/shelf/books" element={<ShelfBooksPage />} />
            <Route path="/shelf/list" element={<ShelfListPage />} />
            <Route path="/rooms" element={<RoomListPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/my" element={<MyPage />} />
          </Route>
          <Route path="/rooms/new" element={<RoomCreatePage />} />
          <Route path="/rooms/join" element={<RoomJoinPage />} />
          <Route path="/rooms/:roomId" element={<RoomDetailPage />} />
          <Route path="/rooms/:roomId/stories/:storyId" element={<StoryDetailPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
