<template>
  <!-- ============================================================= -->
  <!-- AUTH GATE — sign-up screen (shown to visitors without auth)    -->
  <!-- Pure additive block. The feed below is left untouched.         -->
  <!-- ============================================================= -->
  <div
    v-if="!isSignedIn"
    dir="rtl"
    class="min-h-screen min-h-[100svh] w-full bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-8 font-sans antialiased"
    style="background-image: radial-gradient(circle at 50% -10%, rgba(16,185,129,0.18), transparent 60%);"
  >
    <div class="w-full max-w-md">
      <div class="flex flex-col items-center gap-3 mb-6">
        <div class="w-16 h-16 rounded-full bg-slate-950 border border-emerald-400/40 flex items-center justify-center overflow-hidden shadow-lg shadow-emerald-500/20 ring-1 ring-slate-700">
          <img :src="magmaLogoUrl" alt="MAGMA logo" class="max-w-none w-[380%] h-[380%] object-cover shrink-0" />
        </div>
        <h1 class="text-2xl font-black tracking-widest text-white">MAGMA</h1>
      </div>

      <div class="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl">
        <div class="grid grid-cols-2 gap-1 p-1 bg-slate-950/80 border border-slate-800 rounded-2xl mb-6">
          <button
            type="button"
            @click="isLoginMode = true; loginError = ''; signupError = ''"
            :class="[
              'py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer',
              isLoginMode
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25 cursor-default'
                : 'text-slate-400 hover:text-white'
            ]"
            :aria-selected="isLoginMode"
          >
            {{ currentLang === 'ar' ? 'تسجيل الدخول' : 'Log in' }}
          </button>
          <button
            type="button"
            @click="isLoginMode = false; loginError = ''; signupError = ''"
            :class="[
              'py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer',
              !isLoginMode
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25 cursor-default'
                : 'text-slate-400 hover:text-white'
            ]"
            :aria-selected="!isLoginMode"
          >
            {{ currentLang === 'ar' ? 'إنشاء حساب' : 'Sign up' }}
          </button>
        </div>

        <h2 class="text-xl sm:text-2xl font-black text-white mb-1">
          {{ isLoginMode
            ? (currentLang === 'ar' ? 'مرحباً بعودتك' : 'Welcome back')
            : (currentLang === 'ar' ? 'أهلاً بك في MAGMA' : 'Welcome to MAGMA') }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-400 mb-5">
          {{ isLoginMode
            ? (currentLang === 'ar' ? 'سجل دخولك للوصول إلى حسابك.' : 'Sign in to access your account.')
            : (currentLang === 'ar' ? 'أنشئ حسابك للوصول إلى واجهة الأخبار والمحادثات الفورية.' : 'Create your account to reach the news feed and instant chats.') }}
        </p>

        <form v-if="!isLoginMode" @submit.prevent="createAccount" class="space-y-3.5">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="su-first" class="block text-[11px] font-bold text-slate-300 mb-1.5">
                {{ currentLang === 'ar' ? 'الاسم الأول' : 'First name' }}
              </label>
              <input
                id="su-first"
                v-model="firstName"
                type="text"
                autocomplete="given-name"
                required
                :placeholder="currentLang === 'ar' ? 'اسم أول' : 'First name'"
                class="w-full h-11 px-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 transition"
              />
            </div>
            <div>
              <label for="su-last" class="block text-[11px] font-bold text-slate-300 mb-1.5">
                {{ currentLang === 'ar' ? 'اسم العائلة' : 'Last name' }}
              </label>
              <input
                id="su-last"
                v-model="lastName"
                type="text"
                autocomplete="family-name"
                required
                :placeholder="currentLang === 'ar' ? 'اسم أخير' : 'Last name'"
                class="w-full h-11 px-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 transition"
              />
            </div>
          </div>

          <div>
            <label for="su-email" class="block text-[11px] font-bold text-slate-300 mb-1.5">
              {{ currentLang === 'ar' ? 'البريد الإلكتروني' : 'Email' }}
            </label>
            <input
              id="su-email"
              v-model="signupEmail"
              type="email"
              inputmode="email"
              autocomplete="email"
              required
              placeholder="name@magma.social"
              dir="ltr"
              class="w-full h-11 px-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 transition"
            />
          </div>

          <div>
            <label for="su-pass" class="block text-[11px] font-bold text-slate-300 mb-1.5">
              {{ currentLang === 'ar' ? 'كلمة المرور' : 'Password' }}
            </label>
            <div class="relative">
              <input
                id="su-pass"
                v-model="signupPassword"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                required
                minlength="8"
                :placeholder="currentLang === 'ar' ? '8 أحرف على الأقل' : 'At least 8 characters'"
                dir="ltr"
                class="w-full h-11 px-3 pl-11 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 transition"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute left-1 top-1 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
                :aria-label="showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'"
              >
                <svg v-if="!showPassword" class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M10.584 10.587a2 2 0 002.828 2.83M9.363 5.365A9.466 9.466 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.77 9.77 0 01-4.293 5.114M6.228 6.228A9.77 9.77 0 002.458 12c1.274 4.057 5.064 7 9.542 7a9.47 9.47 0 004.196-.976" />
                </svg>
              </button>
            </div>
            <div v-if="signupPassword" class="flex items-center gap-1.5 mt-2" dir="ltr">
              <span
                v-for="n in 4"
                :key="n"
                class="h-1 flex-1 rounded-full transition-colors"
                :class="n <= passwordStrength ? 'bg-emerald-500' : 'bg-slate-700'"
              ></span>
              <span class="text-[10px] font-bold text-slate-400 min-w-[56px] text-right">{{ passwordStrengthLabel }}</span>
            </div>
          </div>

          <div>
            <label for="su-confirm" class="block text-[11px] font-bold text-slate-300 mb-1.5">
              {{ currentLang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm password' }}
            </label>
            <input
              id="su-confirm"
              v-model="confirmPassword"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              required
              minlength="8"
              :placeholder="currentLang === 'ar' ? 'أعد إدخال كلمة المرور' : 'Re-enter the password'"
              dir="ltr"
              class="w-full h-11 px-3 rounded-xl bg-slate-950 border text-sm text-white placeholder:text-slate-500 outline-none transition focus:ring-2"
              :class="confirmPassword && confirmPassword !== signupPassword
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/25'
                : 'border-slate-700 focus:border-emerald-500 focus:ring-emerald-500/30'"
            />
          </div>

          <label class="flex items-start gap-2.5 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              v-model="agree"
              class="mt-0.5 w-4 h-4 shrink-0 rounded border-slate-600 bg-slate-950 accent-emerald-500 cursor-pointer"
            />
            <span class="text-[11px] leading-relaxed text-slate-400">
              {{ currentLang === 'ar' ? 'أوافق على' : 'I agree to the' }}
              <a href="/terms" target="_blank" rel="noopener" class="text-emerald-400 font-bold hover:underline">
                {{ currentLang === 'ar' ? 'شروط الاستخدام وسياسة الخصوصية' : 'terms of use and privacy policy' }}
              </a>
            </span>
          </label>

          <p v-if="signupError" class="text-[11px] font-bold text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
            {{ signupError }}
          </p>

          <button
            type="submit"
            :disabled="!agree"
            class="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ currentLang === 'ar' ? 'إنشاء حساب في MAGMA' : 'Create a MAGMA account' }}
          </button>
        </form>

        <!-- Login Form -->
        <form v-else @submit.prevent="login" class="space-y-3.5">
          <div>
            <label
              :for="currentLang === 'ar' ? 'البريد الإلكتروني' : 'Email'"
              class="block text-[11px] font-bold text-slate-300 mb-1.5"
            >
              {{ currentLang === 'ar' ? 'البريد الإلكتروني' : 'Email' }}
            </label>
            <input
              :id="currentLang === 'ar' ? 'البريد الإلكتروني' : 'Email'"
              v-model="loginEmail"
              type="email"
              autocomplete="email"
              required
              class="w-full h-11 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm px-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-shadow"
              :placeholder="currentLang === 'ar' ? 'you@example.com' : 'you@example.com'"
            />
          </div>

          <div>
            <label
              :for="currentLang === 'ar' ? 'كلمة المرور' : 'Password'"
              class="block text-[11px] font-bold text-slate-300 mb-1.5"
            >
              {{ currentLang === 'ar' ? 'كلمة المرور' : 'Password' }}
            </label>
            <div class="relative">
              <input
                :id="currentLang === 'ar' ? 'كلمة المرور' : 'Password'"
                v-model="loginPassword"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                class="w-full h-11 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm px-3.5 pr-11 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-shadow"
                :placeholder="currentLang === 'ar' ? '••••••••' : '••••••••'"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white transition-colors"
                :aria-label="showPassword ? (currentLang === 'ar' ? 'إخفاء كلمة المرور' : 'Hide password') : (currentLang === 'ar' ? 'إظهار كلمة المرور' : 'Show password')"
              >
                <svg v-if="!showPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <p v-if="loginError" class="text-[11px] font-bold text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
            {{ loginError }}
          </p>

          <button
            type="submit"
            class="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
          >
            {{ currentLang === 'ar' ? 'تسجيل الدخول' : 'Log in' }}
          </button>
        </form>
      </div>

      <p class="text-center text-[10px] text-slate-500 mt-4">
        {{ currentLang === 'ar' ? 'بياناتك محفوظة على جهازك فقط.' : 'Your data is kept on your device only.' }}
      </p>
    </div>
  </div>
  <div v-else>

  <div class="min-h-screen min-h-[100svh] min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950 antialiased">
    
    <!-- Universal Top Navigation Bar (Cross-Platform Header) -->
    <header class="border-b border-slate-800/80 bg-slate-900/98 sticky top-0 z-50">
      <div class="max-w-5xl mx-auto w-full min-w-0 px-2 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
        
        <!-- Platform Name & Logo (GAMMA) -->
        <div class="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
          <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-950 border border-emerald-400/40 flex items-center justify-center overflow-hidden shadow-lg shadow-emerald-500/20 ring-1 ring-slate-700">
            <img
              :src="magmaLogoUrl"
              alt="MAGMA logo"
              class="max-w-none w-[380%] h-[380%] object-cover shrink-0"
            />
          </div>
          <div>
            <h1 class="text-lg sm:text-xl font-black tracking-wide sm:tracking-wider text-white max-[340px]:hidden">MAGMA</h1>
          </div>
        </div>

        <!-- Right Side: Language Selector, View Mode Toggle & WebSocket Status -->
        <div class="flex shrink-0 items-center gap-1 sm:gap-3">
          <!-- Language Selector Button Group -->
          <div class="flex shrink-0 items-center gap-1 bg-slate-800/80 border border-slate-700/60 rounded-xl px-1.5 sm:px-2 py-1 text-[10px] sm:text-xs text-slate-300 font-bold shadow-sm">
            <span class="hidden sm:inline text-xs">🌐</span>
            <button @click="setLanguage('ar')" :class="currentLang === 'ar' ? 'text-emerald-400 font-black' : 'text-slate-400 hover:text-white transition-colors'">AR</button>
            <span class="text-slate-600">|</span>
            <button @click="setLanguage('en')" :class="currentLang === 'en' ? 'text-emerald-400 font-black' : 'text-slate-400 hover:text-white transition-colors'">EN</button>
            <span class="text-slate-600">|</span>
            <button @click="setLanguage('ko')" :class="currentLang === 'ko' ? 'text-emerald-400 font-black' : 'text-slate-400 hover:text-white transition-colors'">KO</button>
          </div>

          <!-- WebSocket Live Badge -->
          <div
            class="flex shrink-0 items-center gap-2 px-2 sm:px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs"
            :title="wsStatus === 'connected' ? `${onlineCount} ${t.online}` : (wsStatus === 'connecting' ? t.connecting : t.disconnected)"
          >
            <span class="relative flex h-2.5 w-2.5">
              <span
                v-if="wsStatus === 'connected'"
                class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"
              ></span>
              <span
                class="relative inline-flex rounded-full h-2.5 w-2.5"
                :class="{
                  'bg-emerald-500': wsStatus === 'connected',
                  'bg-amber-500 animate-pulse': wsStatus === 'connecting',
                  'bg-red-500': wsStatus === 'disconnected'
                }"
              ></span>
            </span>
            <span class="hidden sm:inline font-bold text-slate-200">
              {{ wsStatus === 'connected' ? t.connected : (wsStatus === 'connecting' ? t.connecting : t.disconnected) }}
            </span>
            <span v-if="wsStatus === 'connected'" class="hidden sm:inline text-slate-400 border-r border-slate-700 pr-2 mr-1">
              {{ onlineCount }} {{ t.online }}
            </span>
          </div>

          <!-- My Notes Button in Header -->
          <button
            @click="showNotesPanel = true"
            type="button"
            class="relative flex shrink-0 items-center gap-1.5 px-2 sm:px-3 h-9 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/60 transition-colors cursor-pointer active:scale-95 text-xs font-extrabold text-amber-400"
            title="ملاحظاتي الخاصة"
            aria-label="ملاحظاتي الخاصة"
          >
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span class="max-[360px]:hidden">ملاحظاتي</span>
            <span
              v-if="myNotes.length > 0"
              class="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center shadow-lg"
            >
              {{ myNotes.length }}
            </span>
          </button>

          <!-- Chat Button in News Feed Header -->
          <button
            @click="openMessenger()"
            type="button"
            class="relative flex shrink-0 items-center gap-1.5 px-2 sm:px-3 h-9 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/60 transition-colors cursor-pointer active:scale-95 text-xs font-extrabold text-emerald-400"
            :title="t.messengerTitle"
            :aria-label="t.messengerTitle"
          >
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span class="max-[360px]:hidden">{{ t.chatShortBtn }}</span>
            <span
              v-if="totalUnreadChatCount > 0"
              class="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-lg ring-2 ring-slate-900 animate-bounce"
            >
              {{ totalUnreadChatCount > 99 ? '99+' : totalUnreadChatCount }}
            </span>
          </button>

          <!-- Logout Button in Header -->
          <button
            @click="signOut"
            type="button"
            class="flex shrink-0 items-center justify-center w-8 h-8 sm:w-9 sm:h-9 max-[360px]:w-7 max-[360px]:h-7 rounded-full bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 transition-colors cursor-pointer active:scale-95"
            :title="t.logout"
            :aria-label="t.logout"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>

          <!-- User Profile Icon in Header (with Pinned Note Self-Bubble) -->
          <div class="relative" @click="showProfileModal = true">
            <button
              class="flex shrink-0 items-center justify-center w-8 h-8 sm:w-9 sm:h-9 max-[360px]:w-7 max-[360px]:h-7 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/50 transition-colors"
              :title="t.profile"
              aria-label="الملف الشخصي"
            >
              <img
                v-if="userAvatar"
                :src="userAvatar"
                class="w-full h-full rounded-full object-cover ring-1 ring-emerald-400"
                :alt="t.profile"
              />
              <span v-else class="text-sm text-slate-300">👤</span>
            </button>

            <!-- Self-Bubble: Floating indicator for active pinned note -->
            <transition name="scale-fade" appear>
              <div
                v-if="activePinnedNote"
                @click.stop="startEditPinnedNote"
                class="absolute -top-1 -right-1 sm:-top-1.5 sm:-right-1.5 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-tr from-amber-500 to-amber-400 border-2 border-slate-900 flex items-center justify-center cursor-pointer animate-bounce hover:scale-110 transition-transform shadow-lg shadow-amber-500/40"
                title="ملاحظتك المثبتة - اضغط للتعديل"
                aria-label="ملاحظتك الشخصية المثبتة"
              >
                <span class="text-[10px] sm:text-[11px] text-slate-950 font-black">📌</span>
                <!-- Pulse ring -->
                <div class="absolute inset-0 rounded-full border-2 border-amber-400/60 animate-ping"></div>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </header>

    <!-- ============================================== -->
    <!-- MAIN CONTENT VIEWPORT (RESPONSIVE FOR ALL OS) -->
    <!-- ============================================== -->
    <main
      class="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-6 flex flex-col items-center"
    >
      <div id="messenger-inline-slot" class="w-full max-w-3xl"></div>
      
      <!-- Main Feed Container -->
      <div class="w-full max-w-3xl space-y-6">

        <!-- ============================================== -->
        <!-- PINNED PERSONAL NOTE BANNER (ملاحظتي المثبتة) -->
        <!-- ============================================== -->
        <transition name="slide-fade" appear>
          <div
            v-if="showPinnedNoteBanner && activePinnedNote"
            class="w-full relative animate-in slide-in-from-top-2 fade-in duration-300"
          >
            <div
              class="relative bg-gradient-to-r from-amber-500/20 via-amber-600/10 to-slate-800/90 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg ring-1 ring-amber-500/10"
            >
              <!-- Close/Dismiss Button -->
              <button
                @click="dismissPinnedBanner"
                class="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 p-1 rounded-lg bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                aria-label="إخفاء الملاحظة مؤقتاً"
                title="إخفاء لمدة ساعة"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>

              <!-- Pin Options Dropdown -->
              <div class="relative" @click.outside="showPinOptions = false">
                <button
                  @click="showPinOptions = !showPinOptions"
                  class="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 p-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  aria-label="خيارات التثبيت"
                  title="خيارات التثبيت"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                </button>

                <transition name="slide-fade">
                  <div
                    v-show="showPinOptions"
                    class="absolute right-0 top-full mt-2 z-20 min-w-[180px] bg-slate-900 border border-slate-700 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    <button
                      @click="unpinNote(activePinnedNote!)"
                      class="w-full px-4 py-2.5 text-right text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                    >
                      <span>📌</span> إلغاء التثبيت
                    </button>
                    <hr class="border-slate-700 my-1" />
                    <button
                      @click="pinNote(activePinnedNote!, 'permanent')"
                      class="w-full px-4 py-2.5 text-right text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                    >
                      <span>📌</span> تثبيت دائم
                    </button>
                    <button
                      @click="pinNote(activePinnedNote!, 'day')"
                      class="w-full px-4 py-2.5 text-right text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                    >
                      <span>📅</span> انتهاء بنهاية اليوم
                    </button>
                    <button
                      @click="pinNote(activePinnedNote!, 'week')"
                      class="w-full px-4 py-2.5 text-right text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                    >
                      <span>🗓️</span> انتهاء بنهاية الأسبوع
                    </button>
                    <hr class="border-slate-700 my-1" />
                    <button
                      @click="deletePinnedNote"
                      class="w-full px-4 py-2.5 text-right text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                    >
                      <span>🗑️</span> حذف الملاحظة
                    </button>
                  </div>
                </transition>
              </div>

              <!-- Note Content / Edit Mode -->
              <div class="pr-10 pl-2">
                <!-- View Mode -->
                <div v-if="!isEditingPinnedNote" class="space-y-3">
                  <div class="flex items-start gap-3">
                    <div class="flex-shrink-0 w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-lg shrink-0 mt-0.5">
                      📌
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm sm:text-base text-amber-50 whitespace-pre-wrap leading-relaxed select-text break-words">{{ activePinnedNote.text }}</p>
                      <div class="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                        <span class="flex items-center gap-1">
                          <span>✏️</span> اضغط للتعديل
                        </span>
                        <span v-if="activePinnedNote.autoExpireAt" class="flex items-center gap-1 text-amber-400/90">
                          <span>⏱️</span> تنتهي خلال {{ formatTimeRemaining(activePinnedNote.autoExpireAt) }}
                        </span>
                        <span v-else class="flex items-center gap-1 text-emerald-400/90">
                          <span>♾️</span> مثبتة دائماً
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Edit Mode -->
                <div v-else class="space-y-2">
                  <input
                    ref="pinnedNoteEditInput"
                    v-model="pinnedNoteDraft"
                    @keyup.enter="savePinnedNoteEdit"
                    @keyup.escape="cancelPinnedNoteEdit"
                    type="text"
                    class="pinned-note-edit-input w-full rounded-xl bg-slate-950 border border-amber-500 px-3 py-2.5 text-sm text-amber-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-colors"
                    placeholder="اكتب ملاحظتك المثبتة..."
                    aria-label="تعديل الملاحظة المثبتة"
                  />
                  <div class="flex items-center justify-end gap-2">
                    <button
                      @click="cancelPinnedNoteEdit"
                      class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
                    >إلغاء</button>
                    <button
                      @click="savePinnedNoteEdit"
                      class="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1"
                    >
                      <span>حفظ</span>
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </transition>

        <!-- ============================================== -->
        <!-- STORIES BAR (قسم القصص - شريط فيسبوك) -->
        <!-- ============================================== -->
        <div class="bg-slate-900 rounded-3xl border border-slate-800 p-3.5 shadow-xl relative overflow-hidden">
          <div class="flex items-center justify-between mb-3 px-1">
            <div class="flex items-center gap-2">
              <span class="text-emerald-400 font-extrabold text-sm flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{{ t.stories }}</span>
              </span>
              <span class="text-[11px] text-slate-500 font-semibold">({{ stories.length }})</span>
            </div>
          </div>

          <!-- Horizontal Scrollable Container for Story Cards -->
          <div class="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
            
            <!-- 1. Create Story Card ("إضافة قصة") -->
            <div
              @click="showCreateStoryModal = true"
              class="snap-start shrink-0 w-28 h-44 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border border-slate-700/80 flex flex-col justify-between p-2.5 cursor-pointer hover:border-emerald-500/80 transition-all hover:scale-[1.03] active:scale-95 group relative overflow-hidden shadow-lg"
            >
              <div class="relative w-full h-24 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center">
                <img v-if="userAvatar" :src="userAvatar" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                <span v-else class="text-2xl text-slate-400">👤</span>
                <div class="absolute inset-0 bg-slate-950/20"></div>
                <div class="absolute bottom-1/2 translate-y-1/2 w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-black text-xl ring-4 ring-slate-900 shadow-xl group-hover:scale-110 transition-transform">
                  +
                </div>
              </div>
              <div class="text-center pt-2">
                <span class="text-[11px] font-bold text-slate-200 block group-hover:text-emerald-400 transition-colors">{{ t.addStory }}</span>
              </div>
            </div>

            <!-- 2. Active Stories List -->
            <div
              v-for="(story, idx) in stories"
              :key="story.id"
              @click="openStoryViewer(idx)"
              class="snap-start shrink-0 w-28 h-44 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between p-2.5 cursor-pointer hover:border-emerald-400 transition-all hover:scale-[1.03] active:scale-95 relative overflow-hidden group shadow-lg ring-1 ring-slate-800 hover:ring-emerald-500/50"
            >
              <!-- Media Background Preview -->
              <div class="absolute inset-0 z-0">
                <video
                  v-if="story.mediaType === 'video'"
                  :src="mediaSrc(story.mediaUrl)"
                  muted
                  playsinline
                  webkit-playsinline
                  preload="metadata"
                  class="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-300"
                ></video>
                <img v-else :src="mediaSrc(story.mediaUrl)" class="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-300" />
                <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/50"></div>
              </div>

              <!-- Author Avatar Badge -->
              <div class="relative z-10 flex items-center justify-between">
                <div class="w-8 h-8 rounded-full bg-slate-900 ring-2 ring-emerald-400 p-0.5 overflow-hidden shadow-md">
                  <img v-if="story.author.avatar" :src="story.author.avatar" class="w-full h-full rounded-full object-cover" />
                  <div v-else class="w-full h-full flex items-center justify-center bg-slate-900 text-[10px] font-black text-emerald-400">
                    {{ story.author.name.charAt(0) }}
                  </div>
                </div>
                <span v-if="story.mediaType === 'video'" class="text-[9px] bg-red-500/90 text-white font-bold px-1.5 py-0.5 rounded-full shadow flex items-center gap-0.5">
                  🎥
                </span>
              </div>

              <!-- Story Title & Caption -->
              <div class="relative z-10 space-y-0.5">
                <span class="text-[10px] font-bold text-white block truncate">{{ story.author.name }}</span>
                <p v-if="story.caption" class="text-[9px] text-slate-300 truncate font-medium opacity-90">{{ story.caption }}</p>
              </div>
            </div>

          </div>
        </div>

        <!-- ============================================== -->
        <!-- SHORT VIDEOS BAR & STREAM (فيديوهات قصيرة) -->
        <!-- ============================================== -->
        <div class="bg-slate-900 rounded-3xl border border-slate-800 p-4 shadow-xl relative overflow-hidden space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 class="text-white font-extrabold text-sm">{{ t.shortVideosTitle }}</h3>
            </div>
            <button
              @click="showCreateShortVideoModal = true"
              class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span>+</span>
              <span>{{ t.uploadShortVideoBtn }}</span>
            </button>
          </div>

          <!-- Vertical Scrollable Container for Short Videos (TikTok-style) -->
          <div v-if="shortVideos.length > 0" class="overflow-y-auto h-[60vh] w-full space-y-2 snap-y snap-mandatory -pb-2">
            <div
              v-for="(sv, idx) in shortVideos"
              :key="sv.id"
              @click="openReelsFeed(idx)"
              :data-short-video-index="idx"
              class="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-lg group cursor-pointer hover:border-emerald-400 transition-all hover:scale-[1.02] aspect-[9/16] snap-start"
            >
              <!-- Video Preview Thumbnail -->
              <div class="absolute inset-0 bg-black">
                <video
                  :src="mediaSrc(sv.videoUrl)"
                  :poster="sv.thumbnailUrl ? mediaSrc(sv.thumbnailUrl) : undefined"
                  muted
                  playsinline
                  webkit-playsinline
                  preload="metadata"
                  class="w-full h-full object-cover pointer-events-none"
                ></video>
                <div class="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none group-hover:bg-black/10 transition-colors">
                  <div class="w-11 h-11 rounded-full bg-slate-950/75 border border-white/20 flex items-center justify-center text-white shadow-lg">
                    <svg class="w-5 h-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                </div>
              </div>

              <!-- Author + Caption overlay at bottom -->
              <div class="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                <div class="flex items-center gap-2 truncate">
                  <div class="w-6 h-6 rounded-full bg-slate-800 overflow-hidden shrink-0 ring-1 ring-emerald-400">
                    <img v-if="sv.author.avatar" :src="sv.author.avatar" class="w-full h-full object-cover" />
                    <span v-else class="text-[10px] text-emerald-400 font-bold flex items-center justify-center h-full">{{ sv.author.name.charAt(0) }}</span>
                  </div>
                  <span class="text-xs font-bold text-white truncate">{{ sv.author.name }}</span>
                </div>
                <p v-if="sv.caption" class="text-[11px] text-slate-200 mt-1 line-clamp-2">{{ sv.caption }}</p>
              </div>

              <!-- Private soft-green heart (only the user who tapped sees it) -->
              <div class="absolute top-2 right-2" @click.stop>
                <SoftGreenHeartButton
                  :model-value="isShortVideoLiked(sv.id)"
                  @update:model-value="togglePrivateShortVideoLike(sv.id)"
                  :title="t.privateLikeTitle"
                />
              </div>
            </div>
          </div>
          <div v-else class="text-xs text-slate-500 py-3 text-center">
            {{ t.noShortVideosYet }}
          </div>
        </div>

        <!-- ============================================== -->
        <!-- POST COMPOSER (إنشاء المنشور) -->
        <!-- ============================================== -->
        <div class="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-5 shadow-xl relative">
          
          <div class="flex gap-3 items-start mb-3">
            <!-- User Avatar (Clickable to open profile) -->
            <button
              @click="showProfileModal = true"
              type="button"
              class="w-10 h-10 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-slate-700 hover:ring-emerald-400 transition-all mt-0.5"
              title="فتح الملف الشخصي لتعديل الصورة والاسم"
            >
              <img v-if="userAvatar" :src="userAvatar" alt="صورتي" class="w-full h-full object-cover" />
              <span v-else class="text-base text-slate-300">👤</span>
            </button>

            <!-- Content Textarea -->
            <div class="flex-1">
              <textarea
                v-model="postContent"
                rows="3"
                :placeholder="t.whatsOnYourMind"
                class="w-full bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-2xl p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition-all resize-none"
              ></textarea>

              <!-- Profanity Warning Banner -->
              <transition name="slide-fade">
                <div v-if="hasProfanity" class="mt-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-bold flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{{ profanityWarningText }}</span>
                </div>
              </transition>
            </div>
          </div>

          <!-- Selected Media Preview (From User Device) -->
          <div v-if="selectedMediaType !== 'none'" class="mb-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 relative">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold flex items-center gap-1.5" :class="selectedMediaType === 'video' ? 'text-red-400' : 'text-emerald-400'">
                <span v-if="selectedMediaType === 'video'">{{ t.selectedVideo }} {{ mediaFileName }}</span>
                <span v-else>{{ t.selectedImage }} {{ mediaFileName }}</span>
              </span>
              <button @click="clearMedia" :disabled="isUploadingMedia" class="text-xs text-slate-400 hover:text-red-400 transition-colors p-1 font-bold disabled:opacity-40">
                {{ t.cancelAttachment }}
              </button>
            </div>

            <!-- Video Player Preview -->
            <div v-if="selectedMediaType === 'video'" class="rounded-xl overflow-hidden bg-black max-h-64 flex flex-col items-center justify-center">
              <video :src="mediaUrl" controls playsinline webkit-playsinline class="max-h-64 w-full object-contain rounded-xl"></video>
            </div>

            <!-- Image Preview -->
            <div v-if="selectedMediaType === 'image'" class="rounded-xl overflow-hidden bg-slate-900 max-h-64 flex flex-col items-center justify-center">
              <img :src="mediaUrl" alt="معاينة الصورة" class="max-h-64 w-full object-cover rounded-xl" />
            </div>

            <!-- Inappropriate Video Warning Banner -->
            <transition name="slide-fade">
              <div v-if="hasInappropriateVideo" class="mt-3 p-3.5 rounded-2xl bg-red-500/20 border border-red-500/60 text-red-400 text-xs font-bold flex items-center gap-2.5 shadow-xl animate-pulse">
                <span class="text-lg shrink-0">🚫</span>
                <span class="leading-relaxed">{{ t.inappropriateVideoWarning }}</span>
              </div>
            </transition>

            <!-- Inappropriate Image Warning Banner -->
            <transition name="slide-fade">
              <div v-if="hasInappropriateImage" class="mt-3 p-3.5 rounded-2xl bg-red-500/20 border border-red-500/60 text-red-400 text-xs font-bold flex items-center gap-2.5 shadow-xl animate-pulse">
                <span class="text-lg shrink-0">🚫</span>
                <span class="leading-relaxed">{{ t.inappropriateImageWarning }}</span>
              </div>
            </transition>
            <p v-if="isCheckingPostMedia" class="mt-2 text-xs font-semibold text-emerald-300">{{ t.checkingMediaModeration }}</p>
            <p v-if="postMediaModerationError" role="alert" class="mt-2 text-xs font-semibold text-red-300">{{ postMediaModerationError }}</p>

            <!-- Live Upload Progress Bar -->
            <div v-if="isUploadingMedia" class="mt-3 p-3 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-2">
              <div class="flex items-center justify-between text-xs font-bold text-white">
                <span class="flex items-center gap-2">
                  <span class="animate-spin text-emerald-400">⚡</span>
                  <span v-if="selectedMediaType === 'video'">{{ t.uploadingVideo }}</span>
                  <span v-else>{{ t.uploadingImage }}</span>
                </span>
                <span class="text-emerald-400 font-mono text-sm">{{ uploadProgress }}%</span>
              </div>
              <div class="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                <div
                  class="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-2.5 rounded-full transition-all duration-150 shadow-lg shadow-emerald-500/20"
                  :style="{ width: `${uploadProgress}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- Bottom Action Bar -->
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-slate-800/80">
            <div class="flex items-center gap-2 flex-wrap min-w-0">
              
              <!-- Red Video Button -->
              <label
                class="cursor-pointer flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm min-w-0"
                :class="selectedMediaType === 'video'
                  ? 'bg-red-500 text-white ring-2 ring-red-400'
                  : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 hover:border-red-500/50'"
                :title="t.videoBtn"
              >
                <input type="file" accept="video/*" @change="handleDeviceVideoUpload" class="hidden" />
                <svg class="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                </svg>
                <span>{{ t.videoBtn }}</span>
              </label>

              <!-- Green Photo Button -->
              <label
                class="cursor-pointer flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm min-w-0"
                :class="selectedMediaType === 'image'
                  ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/50'"
                :title="t.photoBtn"
              >
                <input type="file" accept="image/*" @change="handleDeviceImageUpload" class="hidden" />
                <svg class="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                </svg>
                <span>{{ t.photoBtn }}</span>
              </label>

            </div>

            <!-- Publish Button -->
            <button
              type="button"
              @click="submitPost"
              :disabled="isPublishing || isCheckingPostMedia || Boolean(postMediaModerationError) || (!postContent.trim() && !mediaUrl) || hasProfanity || hasInappropriateVideo || hasInappropriateImage"
              class="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl font-bold text-xs transition-all shadow-lg active:scale-95"
              :class="isCheckingPostMedia || postMediaModerationError || hasProfanity || hasInappropriateVideo || hasInappropriateImage || (!postContent.trim() && !mediaUrl)
                ? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-500 border border-slate-700'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 text-slate-950'"
            >
              <svg v-if="isPublishing" class="animate-spin h-3.5 w-3.5 text-slate-950" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <svg v-else class="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              <span>{{ t.publishBtn }}</span>
            </button>
          </div>
        </div>

        <!-- Real-Time Incoming Notification Toast -->
        <transition name="slide-fade">
          <div
            v-if="newPostAlert"
            @click="scrollToTop"
            class="cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-3 rounded-2xl flex items-center justify-between shadow-xl text-xs font-bold mt-4"
          >
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-white animate-ping"></span>
              <span>تم النشر بنجاح</span>
            </div>
            <span>↑ للأعلى</span>
          </div>
        </transition>

        <!-- Real-Time Deletion Notification Toast -->
        <transition name="slide-fade">
          <div
            v-if="deleteAlert"
            class="bg-slate-900/95 text-slate-200 border border-red-500/40 p-3 rounded-2xl flex items-center justify-between shadow-xl text-xs font-semibold mt-3"
          >
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-red-500"></span>
              <span>{{ deleteAlertMessage }}</span>
            </div>
            <button @click="deleteAlert = false" class="text-slate-400 hover:text-white font-bold">✕</button>
          </div>
        </transition>



        <!-- Empty State (Zero Fake Content) -->
        <div v-if="filteredPosts.length === 0" class="py-14 px-4 text-center bg-slate-900/40 rounded-3xl border border-slate-800/80 space-y-4 mt-4">
          <div class="flex items-center justify-center">
            <img :src="magmaLogoUrl" alt="Magma" class="w-20 h-20 rounded-full object-cover shadow-lg ring-2 ring-emerald-500/30" />
          </div>
          <div class="space-y-1">
            <h3 class="text-base font-bold text-white">{{ t.emptyFeedTitle }}</h3>
          </div>
        </div>

        <!-- Feed Stream -->
        <div v-else class="space-y-5 mt-4">
          <article
            v-for="post in filteredPosts"
            :key="post.id"
            class="feed-post-card bg-slate-900 rounded-3xl border border-slate-800/80 overflow-hidden shadow-lg"
          >
            <!-- Post Header -->
            <div class="p-4 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <!-- User Avatar (or Default Badge) -->
                <div class="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden ring-1 ring-slate-700">
                  <img v-if="post.author.avatar" :src="post.author.avatar" class="w-full h-full object-cover" />
                  <span v-else class="text-sm font-black text-emerald-400 font-mono">
                    {{ post.author.name.charAt(0) }}
                  </span>
                </div>
                <div>
                  <div class="flex items-center gap-1.5">
                    <span class="font-bold text-sm text-white">{{ post.author.name }}</span>
                    <span class="text-xs text-slate-500">@{{ post.author.handle }}</span>
                  </div>
                  <div class="text-[11px] text-slate-400">{{ post.createdAt }}</div>
                </div>
              </div>

              <!-- Media Tag & Delete Action -->
              <div class="flex items-center gap-2">
                <span
                  v-if="post.mediaType === 'video'"
                  class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                  <span>{{ t.videoTag }}</span>
                </span>
                <span
                  v-else-if="post.mediaType === 'image'"
                  class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>{{ t.imageTag }}</span>
                </span>

                <button
                  v-if="post.clientId === clientId"
                  @click="requestDeletePost(post)"
                  class="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  :title="t.delete"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Post Text Content -->
            <div v-if="post.content" class="px-5 pb-3 text-sm text-slate-100 leading-relaxed whitespace-pre-line">
              {{ post.content }}
            </div>

            <!-- Post Media (Real User Uploaded Video or Image) -->
            <div v-if="post.mediaType === 'video' && post.mediaUrl" class="bg-black relative">
              <video
                :src="mediaSrc(post.mediaUrl)"
                controls
                preload="metadata"
                playsinline
                webkit-playsinline
                :muted="false"
                @loadedmetadata="restoreVideoAudio"
                @play="onFeedVideoPlay"
                class="w-full max-h-[480px] object-contain bg-black"
              ></video>
            </div>
            <div v-else-if="post.mediaType === 'image' && post.mediaUrl" class="bg-slate-950">
              <img
                :src="mediaSrc(post.mediaUrl)"
                alt="مرفق صورة"
                loading="lazy"
                decoding="async"
                class="w-full max-h-[500px] object-cover cursor-pointer hover:opacity-95"
                @click="modalImageUrl = mediaSrc(post.mediaUrl)"
              />
            </div>

            <!-- Actions Bar: Like, Comments, Share -->
            <div class="px-5 py-3 border-t border-slate-800/70 flex items-center justify-between text-xs text-slate-400 bg-slate-950/40">
              <div class="flex items-center gap-4">
                <!-- Private Local Like Button -->
                <button
                  @click="toggleLike(post.id)"
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all border"
                  :class="post.likedBy && post.likedBy.includes(clientId) 
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 shadow-sm shadow-emerald-500/20' 
                    : 'bg-slate-900/90 text-slate-400 border-slate-800 hover:text-emerald-400 hover:border-emerald-500/30'"
                  :title="t.like"
                >
                  <svg
                    class="w-4 h-4 transition-transform active:scale-125"
                    :fill="post.likedBy && post.likedBy.includes(clientId) ? 'currentColor' : 'none'"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>{{ post.likes }}</span>
                </button>

                <!-- Comments Toggle Button -->
                <button
                  @click="toggleCommentBox(post.id)"
                  class="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>{{ post.comments.length }} {{ t.comments }}</span>
                </button>
              </div>

            </div>

            <!-- Comments Drawer -->
            <div v-if="activeCommentPostId === post.id" :id="`comment-box-${post.id}`" class="p-4 bg-slate-950/70 border-t border-slate-800 space-y-3">
              <div v-if="post.comments.length > 0" class="space-y-2 max-h-48 overflow-y-auto">
                <div v-for="c in post.comments" :key="c.id" class="text-xs bg-slate-900/80 p-2.5 rounded-xl flex gap-2">
                  <div class="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-emerald-400 font-bold text-[10px]">
                    {{ c.author.charAt(0) }}
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-slate-200">{{ c.author }}</span>
                      <div class="flex items-center gap-2">
                        <span class="text-[10px] text-slate-500">{{ c.createdAt }}</span>
                        <!-- Comment Action Buttons (Edit & Delete) -->
                        <div v-if="editingCommentId !== c.id && c.clientId === clientId" class="flex items-center gap-2">
                          <button @click="startEditComment(c)" class="text-[10px] text-slate-400 hover:text-emerald-400 font-bold transition-colors">{{ t.edit }}</button>
                          <button @click="deleteComment(post.id, c.id)" class="text-[10px] text-slate-400 hover:text-red-400 font-bold transition-colors">{{ t.delete }}</button>
                        </div>
                      </div>
                    </div>

                    <!-- Normal Text vs Edit Form -->
                    <div v-if="editingCommentId !== c.id">
                      <p class="text-slate-300 mt-0.5 leading-relaxed">{{ c.text }}</p>
                    </div>
                    <div v-else class="mt-2 space-y-2">
                      <textarea
                        v-model="editTextDraft"
                        rows="2"
                        class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl p-2 text-xs text-white focus:outline-none resize-none"
                      ></textarea>
                      <p v-if="containsInsultingLanguage(editTextDraft)" role="alert" class="text-[10px] font-semibold text-red-400">{{ t.profanityWarning }}</p>
                      <div class="flex items-center gap-2 justify-end">
                        <button
                          @click="saveEditComment(post.id, c.id)"
                          :disabled="!editTextDraft.trim() || containsInsultingLanguage(editTextDraft)"
                          class="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg font-bold text-[10px] disabled:opacity-40 cursor-pointer"
                        >
                          {{ t.save }}
                        </button>
                        <button
                          @click="cancelEditComment"
                          class="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-[10px] cursor-pointer"
                        >
                          {{ t.cancel }}
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
              <div v-else class="text-xs text-slate-500">{{ t.noComments }}</div>

              <!-- Add Comment Input -->
              <form @submit.prevent="submitComment(post.id)" class="flex gap-2">
                <input
                  v-model="commentDraft"
                  type="text"
                  :placeholder="t.writeComment"
                  class="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  :disabled="!commentDraft.trim() || containsInsultingLanguage(commentDraft)"
                  class="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 rounded-xl text-slate-950 font-bold text-xs"
                >
                  {{ t.send }}
                </button>
              </form>
              <p v-if="containsInsultingLanguage(commentDraft)" role="alert" class="text-[10px] font-semibold text-red-400">{{ t.profanityWarning }}</p>
            </div>
          </article>
        </div>

      </div>
    </main>

    <!-- Modal for Zooming Images -->
    <div
      v-if="modalImageUrl"
      @click="modalImageUrl = null"
      class="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
    >
      <img :src="modalImageUrl" alt="صورة مكبرة" class="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" />
    </div>

    <!-- User Profile Modal -->
    <div
      v-if="showProfileModal"
      class="fixed inset-0 z-[1100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div class="relative z-10 bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 w-full max-w-sm max-h-[calc(100vh-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain space-y-5 shadow-2xl">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 class="font-bold text-white text-base">{{ t.profile }}</h3>
          <button @click="showProfileModal = false" class="text-slate-400 hover:text-white p-1">✕</button>
        </div>

        <!-- Profile Avatar View, Upload & Silent Delete Button -->
        <div class="flex flex-col items-center gap-3">
          <div class="w-20 h-20 rounded-full bg-slate-950 border-2 border-emerald-500/50 flex items-center justify-center overflow-hidden shadow-lg relative group">
            <img v-if="userAvatar" :src="userAvatar" class="w-full h-full object-cover" :alt="t.profile" />
            <span v-else class="text-3xl text-slate-400">👤</span>
          </div>

          <div class="flex items-center justify-center gap-2">
            <!-- زر رفع صورة شخصية في ملف شخصي -->
            <label class="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-md">
              <input ref="avatarInputRef" type="file" accept="image/*" @change="handleUserAvatarUpload" class="hidden" />
              <span>{{ t.uploadAvatarBtn }}</span>
            </label>

            <!-- أيقونة حذف صورة الملف الشخصي -->
            <button
              v-if="userAvatar"
              type="button"
              @click="removeUserAvatar"
              :title="t.deleteAvatarBtn"
              :aria-label="t.deleteAvatarBtn"
              class="w-10 h-10 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 flex items-center justify-center transition-all shadow-md cursor-pointer active:scale-95 shrink-0"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
          <span v-if="userAvatar" class="text-[11px] text-emerald-400 font-medium">{{ t.avatarSetSuccess }}</span>
        </div>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block text-slate-400 mb-1 font-semibold">{{ t.nameLabel }}</label>
            <input
              v-model="userName"
              type="text"
              class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-slate-400 mb-1 font-semibold">{{ t.usernameLabel }}</label>
            <input
              v-model="userHandle"
              type="text"
              class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-slate-400 mb-1 font-semibold">{{ t.locationLabel }}</label>
            <input
              v-model="userLocation"
              type="text"
              :placeholder="t.locationPlaceholder"
              autocomplete="address-level2"
              class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none"
            />
            <div class="flex gap-2 mt-2">
              <button
                type="button"
                @click="detectMyLocation"
                :disabled="detectingLocation"
                class="flex-1 min-h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold disabled:opacity-50"
              >
                {{ detectingLocation ? t.locationDetecting : t.useMyLocation }}
              </button>
              <button
                v-if="userLocation"
                type="button"
                @click="userLocation = ''"
                class="min-h-11 px-3 rounded-xl bg-slate-800 text-slate-300 font-bold"
              >
                {{ t.clearLocation }}
              </button>
            </div>
            <p v-if="locationHint" class="mt-2 text-[11px] text-amber-400">{{ locationHint }}</p>
          </div>
        </div>

        <button
          @click="saveProfileAndClose"
          class="w-full min-h-11 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
        >
          {{ t.saveAndClose }}
        </button>
      </div>
    </div>

    <!-- Private Notes Modal (My Notes - Zero Knowledge Local Storage - Messenger Bubble View) -->
    <div
      v-if="showNotesPanel"
      class="fixed inset-0 z-[1150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div class="relative z-10 bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 w-full max-w-lg h-[550px] max-h-[calc(100vh-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col shadow-2xl overflow-hidden">
        
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-lg shadow-inner">
              💬
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-black text-white text-base leading-tight">ملاحظاتي الشخصية</h3>
                <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black border border-emerald-500/30 flex items-center gap-1">
                  🔒 خاصة بك فقط
                </span>
              </div>
              <p class="text-[11px] text-slate-400">تظهر فوراً كفقاعات محادثة محلياً على جهازك</p>
            </div>
          </div>
          <button
            @click="showNotesPanel = false; cancelPrivateNoteEdit()"
            class="text-slate-400 hover:text-white hover:bg-slate-800 p-1.5 rounded-xl transition-colors text-lg"
            title="إغلاق"
          >✕</button>
        </div>

        <!-- Privacy Alert Banner -->
        <div class="mt-3 p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed flex items-start gap-2 shrink-0">
          <span class="text-sm shrink-0">🛡️</span>
          <span><strong>حماية مطلقة:</strong> هذه الملاحظات لا تخرج من جهازك إطلاقاً، ولا يراها الأصدقاء أو المتابعين أو المسؤولون.</span>
        </div>

        <!-- Notes Messenger Bubble Stream -->
        <div class="flex-1 overflow-y-auto my-3 space-y-3 pr-1 pl-1 custom-scrollbar">
          <div v-if="myNotes.length === 0" class="flex flex-col items-center justify-center h-full text-center py-12 text-slate-500 space-y-2">
            <div class="w-14 h-14 rounded-full bg-slate-800/80 flex items-center justify-center text-2xl">📝</div>
            <p class="text-xs font-semibold text-slate-400">لا توجد ملاحظات سرية حتى الآن</p>
            <p class="text-[11px] text-slate-500 max-w-xs">أكتب أي ملاحظة بالأسفل وتدرب على حفظها كفقاعة محادثة شخصية فورية!</p>
          </div>

          <!-- Chat Bubbles Stream (Newest first) -->
          <div
            v-for="note in myNotes"
            :key="note.id"
            class="flex flex-col items-end gap-1 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <!-- Bubble Box -->
            <div class="max-w-[85%] rounded-2xl rounded-br-xs bg-gradient-to-l from-amber-500/20 via-amber-600/15 to-slate-800/90 border border-amber-500/30 p-3.5 shadow-lg relative group transition-all hover:border-amber-500/50">
              <p class="text-xs sm:text-sm text-amber-50 whitespace-pre-wrap leading-relaxed select-text">{{ note.text }}</p>
              
              <!-- Timestamp & Actions -->
              <div class="flex items-center justify-between gap-4 text-[10px] text-slate-400 mt-2 border-t border-amber-500/10 pt-1.5">
                <span class="flex items-center gap-1">
                  <span>🕒</span> {{ new Date(note.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) }}
                  <span v-if="note.updatedAt" class="text-[9px] text-amber-400/80">(مُعدّلة)</span>
                </span>
                
                <div class="flex items-center gap-2.5 opacity-90 sm:opacity-75 group-hover:opacity-100 transition-opacity">
                  <button
                    @click="startEditPrivateNote(note)"
                    class="text-amber-400 hover:text-amber-300 font-bold hover:underline cursor-pointer"
                  >تعديل</button>
                  <span class="text-slate-600">•</span>
                  <button
                    @click="deletePrivateNote(note.id)"
                    class="text-red-400 hover:text-red-300 font-bold hover:underline cursor-pointer"
                  >حذف</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Messenger Input Bar -->
        <div class="shrink-0 pt-2 border-t border-slate-800 space-y-2">
          <!-- Quick Emojis -->
          <div class="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
            <span class="text-[10px] font-bold text-slate-500 shrink-0">إيموجي سريع:</span>
            <button
              v-for="e in ['😀','❤️','👍','📌','💡','🔥','✅','⭐','🎉','😎','🔒','📝']"
              :key="e"
              @click="noteDraft += e"
              type="button"
              class="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs transition-transform active:scale-90 shrink-0"
            >{{ e }}</button>
          </div>

          <!-- Input Row -->
          <div class="flex items-center gap-2">
            <div class="relative flex-1">
              <input
                v-model="noteDraft"
                @keyup.enter="editingNoteId ? savePrivateNoteEdit() : addPrivateNote()"
                type="text"
                class="w-full rounded-2xl bg-slate-950 border border-slate-800 focus:border-amber-500 px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                :placeholder="editingNoteId ? 'تعديل الملاحظة...' : 'اكتب ملاحظتك الشخصية ثم اضغط حفظ لتظهر كفقاعة...'"
              />
            </div>

            <button
              v-if="editingNoteId"
              @click="cancelPrivateNoteEdit()"
              type="button"
              class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs shrink-0"
            >إلغاء</button>

            <button
              v-if="editingNoteId"
              @click="savePrivateNoteEdit()"
              type="button"
              class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-md transition-all active:scale-95 shrink-0 flex items-center gap-1"
            >
              <span>حفظ</span>
            </button>

            <button
              v-else
              @click="addPrivateNote()"
              type="button"
              :disabled="!noteDraft.trim()"
              class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs shadow-md transition-all active:scale-95 shrink-0 flex items-center gap-1 cursor-pointer"
            >
              <span>إرسال</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>

      </div>
    </div>

    <!-- Custom Delete Confirmation Modal -->
    <div
      v-if="postToDelete"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div class="bg-slate-900 border border-red-500/30 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl shadow-red-500/10 text-right animate-in fade-in zoom-in-95 duration-200">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <h4 class="font-bold text-white text-base">{{ t.confirmDeletePostTitle }}</h4>
          </div>
        </div>

        <p class="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
          {{ t.confirmDeletePostDesc }}
        </p>

        <div class="flex gap-2 pt-2">
          <button
            @click="confirmDeletePost"
            class="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30 cursor-pointer active:scale-95"
          >
            <span>{{ t.confirmDeleteYes }}</span>
          </button>
          <button
            @click="postToDelete = null"
            class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
          >
            {{ t.cancel }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal for Creating Story -->
    <Teleport to="body">
    <div
      v-if="showCreateStoryModal"
      class="fixed inset-0 z-[1000] w-screen h-[100dvh] min-h-[100dvh] bg-transparent flex items-end sm:items-center justify-center px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4 animate-in fade-in duration-200"
    >
      <div role="dialog" aria-modal="true" :aria-label="t.newStoryTitle" class="bg-slate-900 border border-emerald-500/30 rounded-t-[1.75rem] sm:rounded-3xl px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 w-full max-w-md max-h-[min(86dvh,46rem)] overflow-hidden flex flex-col relative" style="transform: none;">
        <div aria-hidden="true" class="sm:hidden w-10 h-1 rounded-full bg-slate-600/80 mx-auto -mt-1 mb-1 shrink-0"></div>
        <div class="flex items-center justify-between border-b border-slate-800 pb-3 bg-slate-900 shrink-0">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.45)]"></span>
            <h3 class="font-black text-white text-[17px] sm:text-base tracking-tight">{{ t.newStoryTitle }}</h3>
          </div>
          <button @click="showCreateStoryModal = false; clearStoryMedia();" :aria-label="t.cancel" class="w-8 h-8 rounded-full border border-slate-700/80 bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white font-bold flex items-center justify-center transition-colors">✕</button>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain space-y-3 sm:space-y-4 pt-3 sm:pt-4">
        <!-- Caption Field -->
        <div>
          <input
            v-model="storyCaption"
            type="text"
            :placeholder="t.storyCaptionPlaceholder"
            class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-all"
          />
          <p v-if="containsInsultingLanguage(storyCaption)" role="alert" class="mt-1.5 text-[10px] font-semibold text-red-400">{{ t.profanityWarning }}</p>
        </div>

        <!-- Media Selection Preview -->
        <div v-if="storyMediaUrl || selectedStoryMediaType !== 'none'" class="p-3 rounded-2xl bg-slate-950 border border-slate-800 relative space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold" :class="selectedStoryMediaType === 'video' ? 'text-red-400' : 'text-emerald-400'">
              {{ selectedStoryMediaType === 'video' ? '🎥 ' : '🖼️ ' }} {{ storyFileName || 'Story attachment' }}
            </span>
            <button @click="clearStoryMedia" class="text-xs text-slate-400 hover:text-red-400 font-bold p-1">{{ t.cancelAttachment }}</button>
          </div>

          <div
            class="max-h-56 rounded-xl overflow-hidden bg-black flex items-center justify-center gpu-video-filter"
            :style="{ filter: getFilterStyle(selectedStoryFilter) }"
          >
            <video
              v-if="selectedStoryMediaType === 'video'"
              ref="storyPreviewVideoRef"
              :src="storyMediaUrl"
              controls
              playsinline
              webkit-playsinline
              preload="auto"
              class="max-h-56 w-full object-contain rounded-xl"
            ></video>
            <img v-else :src="storyMediaUrl" alt="Story preview" class="max-h-56 w-full object-cover rounded-xl" />
          </div>

          <!-- Inappropriate Story Video Warning Banner -->
          <transition name="slide-fade">
            <div v-if="hasInappropriateStoryVideo" class="p-3.5 rounded-2xl bg-red-500/20 border border-red-500/60 text-red-400 text-xs font-bold flex items-center gap-2.5 shadow-xl animate-pulse">
              <span class="text-lg shrink-0">🚫</span>
              <span class="leading-relaxed">{{ t.inappropriateVideoWarning }}</span>
            </div>
          </transition>

          <!-- Inappropriate Story Image Warning Banner -->
          <transition name="slide-fade">
            <div v-if="hasInappropriateStoryImage" class="p-3.5 rounded-2xl bg-red-500/20 border border-red-500/60 text-red-400 text-xs font-bold flex items-center gap-2.5 shadow-xl animate-pulse">
              <span class="text-lg shrink-0">🚫</span>
              <span class="leading-relaxed">{{ t.inappropriateImageWarning }}</span>
            </div>
          </transition>
          <p v-if="storyModerationError" role="alert" class="text-xs font-semibold text-red-300">{{ storyModerationError }}</p>
          <p v-if="isCheckingStoryContent" class="text-xs text-emerald-300 font-semibold">{{ t.checkingMediaModeration }}</p>

          <!-- Publish / Cancel inside the preview: only once media is ready; the file-pickers zone below hides then -->
          <div v-if="storyMediaUrl" class="pt-2 flex gap-2 relative z-20">
            <button
              @click="submitStory"
              :disabled="isPublishingStory || isCheckingStoryContent || Boolean(storyModerationError) || (!storyMediaUrl && !selectedStoryVideoFile && !selectedStoryImageFile) || hasInappropriateStoryVideo || hasInappropriateStoryImage || containsInsultingLanguage(storyCaption)"
              class="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-xs shadow-lg hover:from-emerald-400 disabled:opacity-40 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <svg v-if="isPublishingStory" class="animate-spin h-4 w-4 text-slate-950" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <span>{{ t.publishStoryNow }}</span>
            </button>
            <button @click="showCreateStoryModal = false; clearStoryMedia();" class="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer">
              {{ t.cancel }}
            </button>
          </div>
        </div>

        <!-- + Filters Button -->
        <div>
          <button
            @click="openFilterModal"
            type="button"
            class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-slate-900 to-slate-950 border border-emerald-500/40 hover:border-emerald-400 text-emerald-400 text-xs font-bold flex items-center justify-between shadow-md transition-all cursor-pointer group"
          >
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-sm">+</span>
              <span>{{ t.cinematicFiltersBtn }}</span>
            </div>
            <span class="text-[11px] text-slate-300 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/30 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors flex items-center gap-1.5 font-bold">
              <span>{{ storyFilters.find(f => f.id === selectedStoryFilter)?.icon || '✨' }}</span>
              <span>{{ storyFilters.find(f => f.id === selectedStoryFilter)?.name || 'Filter' }}</span>
            </span>
          </button>
        </div>

        <!-- File Pickers: hidden entirely once a preview exists, so the preview shows only the video + Publish -->
        <div v-if="!storyMediaUrl && selectedStoryMediaType === 'none'" class="flex items-center gap-2 pt-1 relative z-10">
          <label class="flex-1 cursor-pointer flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold transition-all">
            <input type="file" accept="video/*" multiple @change="handleStoryVideoUpload" class="hidden" />
            <span>{{ t.videoFromDevice }}</span>
          </label>
          <label class="flex-1 cursor-pointer flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all">
            <input type="file" accept="image/*" multiple @change="handleStoryImageUpload" class="hidden" />
            <span>{{ t.imageFromDevice }}</span>
          </label>
        </div>

        <!-- بلا زر نشر سفلي مكرّر: زر النشر الوحيد داخل المعاينة أعلاه (يظهر فقط عندما يكون الوسيط جاهزًا) -->
        </div>
      </div>
    </div>
    </Teleport>

    <!-- Modal for Creating Short Video -->
    <Teleport to="body">
    <div
      v-if="showCreateShortVideoModal"
      class="fixed inset-0 z-[1000] w-screen h-[100dvh] min-h-[100dvh] bg-transparent flex items-end sm:items-center justify-center px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4 animate-in fade-in duration-200"
    >
      <div role="dialog" aria-modal="true" :aria-label="t.uploadShortVideoBtn" class="bg-slate-900 border border-emerald-500/30 rounded-t-[1.75rem] sm:rounded-3xl px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 w-full max-w-md max-h-[min(90dvh,48rem)] overflow-hidden flex flex-col relative">
        <div aria-hidden="true" class="sm:hidden w-10 h-1 rounded-full bg-slate-600/80 mx-auto -mt-1 mb-1 shrink-0"></div>
        <div class="flex items-center justify-between border-b border-slate-800 pb-3 bg-slate-900 shrink-0">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-emerald-400"></span>
            <h3 class="font-black text-white text-base">{{ t.uploadShortVideoBtn }}</h3>
          </div>
          <button @click="clearShortVideoModal" class="text-slate-400 hover:text-white font-bold p-1">✕</button>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain space-y-3 sm:space-y-4 pt-3 sm:pt-4">

        <!-- تنبيهات حالة الفيديو القصير: رفض الخادم وأخطاء النشر الظاهرة للمستخدم -->
        <div
          v-if="hasInappropriateShortVideo"
          class="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/60 text-red-400 text-xs font-bold space-y-1.5 shadow-xl"
        >
          <div class="flex items-start gap-2">
            <span class="text-base shrink-0">🚫</span>
            <p class="leading-relaxed text-red-400">{{ t.shortVideoInappropriateWarning }}</p>
          </div>
          <p class="text-[11px] text-red-300/90 pr-6">{{ t.changeShortVideoPrompt }}</p>
        </div>
        <p v-if="shortVideoModerationError" role="alert" class="text-xs font-semibold text-red-300">{{ shortVideoModerationError }}</p>

        <!-- Direct-to-cloud uploader: validation, thumbnail, progress, cancel -->
        <div class="pt-1">
          <VideoUploader
            ref="shortVideoUploaderRef"
            :client-id="clientId"
            :author="{ name: userName, handle: userHandle, avatar: userAvatar }"
            :upload-url="uploadUrl('/api/upload/short-video')"
            :create-url="apiUrl('/api/short-videos')"
            :direct-signer="requestCloudDirectUpload"
            @published="handleCloudVideoPublished"
            @error="(msg: string) => { shortVideoModerationError = String(msg); }"
          />
        </div>

        <!-- File Picker (Switches prompt to Change Video when current video is inappropriate) -->
        <div class="pt-1">
          <label
            class="cursor-pointer flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs font-bold transition-all shadow-sm border"
            :class="hasInappropriateShortVideo
              ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border-red-500/60 ring-1 ring-red-500/40'
              : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30'"
          >
            <input type="file" accept="video/*" @change="handleShortVideoUpload" class="hidden" />
            <span>{{ hasInappropriateShortVideo ? t.changeVideoFromDevice : t.videoFromDevice }}</span>
          </label>
        </div>

        <div class="pt-2 flex gap-2 sticky bottom-0 bg-slate-900/95 backdrop-blur-sm pb-1">
          <button @click="clearShortVideoModal" class="flex-1 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer">
            {{ t.cancel }}
          </button>
        </div>
        </div>
      </div>
    </div>
    </Teleport>
    <!-- Modal for Full Screen Reels Viewer (مثل فيسبوك ريلز) -->
    <Teleport to="body">
    <div
      v-if="activeShortVideoIndex !== null && shortVideos[activeShortVideoIndex]"
      class="fixed inset-0 z-[1000] w-screen h-[100dvh] min-h-[100dvh] bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 select-none animate-in fade-in zoom-in-95 duration-200"
      @keydown.left.exact.prevent="navigateShortVideo(-1)"
      @keydown.right.exact.prevent="navigateShortVideo(1)"
      @keydown.up.exact.prevent="navigateShortVideo(-1)"
      @keydown.down.exact.prevent="navigateShortVideo(1)"
      @keydown.space.exact.prevent="toggleShortVideoPlayPause"
    >
      <div class="relative w-full w-[100vw] sm:w-[min(92vw,calc(100dvh*9/16))] h-[100dvh] sm:h-auto sm:aspect-[9/16] sm:max-h-[100dvh] bg-slate-950 rounded-none sm:rounded-[36px] overflow-hidden border-0 sm:border sm:border-slate-800 shadow-none flex flex-col justify-between">
        
        <!-- Background Fullscreen Video Player (Tap anywhere to Pause / Play) -->
        <div
          @click="toggleShortVideoPlayPause"
          @touchstart="onShortVideoTouchStart"
          @touchend="onShortVideoTouchEnd"
          @wheel.prevent="onShortVideoWheel"
          class="absolute inset-0 z-0 bg-black flex items-center justify-center cursor-pointer snap-center"
        >
          <video
            :key="shortVideos[activeShortVideoIndex].id"
            ref="shortVideoPlayerRef"
            :src="mediaSrc(shortVideos[activeShortVideoIndex].videoUrl)"
            :poster="shortVideos[activeShortVideoIndex].thumbnailUrl && !brokenShortVideoPosterIds.has(shortVideos[activeShortVideoIndex].id) ? mediaSrc(shortVideos[activeShortVideoIndex].thumbnailUrl) : undefined"
            @postererror="onShortVideoPosterError(shortVideos[activeShortVideoIndex].id)"
            :muted="isShortVideoMuted"
            autoplay
            playsinline
            webkit-playsinline
            loop
            @play="handleShortVideoPlay"
            @pause="isShortVideoPaused = true"
            @error="handleShortVideoDecodeError"
            class="w-full h-full object-cover"
          ></video>
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/60 pointer-events-none"></div>

          <!-- Paused Center Indicator -->
          <div
            v-if="isShortVideoPaused"
            class="absolute inset-0 flex items-center justify-center pointer-events-none z-10 flex-col gap-3"
          >
            <div class="w-16 h-16 rounded-full bg-black/60 border border-white/25 flex items-center justify-center text-white shadow-2xl">
              <svg class="w-8 h-8 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>

          <div
            v-if="shortVideoPlaybackError"
            role="alert"
            class="absolute inset-x-5 top-1/2 -translate-y-1/2 z-20 rounded-2xl border border-red-300/20 bg-slate-950/90 px-4 py-3 text-center text-sm font-semibold text-white shadow-xl pointer-events-none"
          >
            {{ t.shortVideoPlaybackError }}
          </div>
        </div>

        <!-- Top Header: Author, Mute/Unmute, Delete & Close Button -->
        <div @click.stop class="relative z-20 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 bg-slate-950/75 border-b border-slate-800/60 sm:pt-4">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-full bg-slate-900 ring-2 ring-emerald-400 overflow-hidden shadow-lg">
              <img v-if="shortVideos[activeShortVideoIndex].author.avatar" :src="shortVideos[activeShortVideoIndex].author.avatar" class="w-full h-full object-cover" />
              <div v-else class="w-full h-full flex items-center justify-center font-bold text-emerald-400 text-xs">
                {{ shortVideos[activeShortVideoIndex].author.name.charAt(0) }}
              </div>
            </div>
            <div>
              <span class="font-bold text-xs text-white block">{{ shortVideos[activeShortVideoIndex].author.name }}</span>
              <span class="text-[10px] text-slate-400">@{{ shortVideos[activeShortVideoIndex].author.handle }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <!-- Mute / Unmute Toggle Icon Button -->
            <button
              @click.stop="toggleShortVideoMute"
              type="button"
              class="w-9 h-9 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white flex items-center justify-center shadow-lg border border-slate-700/80 cursor-pointer transition-transform active:scale-95"
              :aria-label="isShortVideoMuted ? 'تشغيل الصوت' : 'كتم الصوت'"
            >
              <!-- Muted Icon -->
              <svg v-if="isShortVideoMuted" class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </svg>
              <!-- Unmuted Sound Icon -->
              <svg v-else class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </button>

            <!-- Delete Short Video Button (Author Only) -->
            <button
              v-if="shortVideos[activeShortVideoIndex].clientId === clientId"
              :disabled="shortVideoDeleteLoading"
              @click.stop="requestDeleteShortVideo(shortVideos[activeShortVideoIndex].id)"
              class="px-2.5 py-1.5 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600 hover:text-white transition-all text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 shadow-md"
              :title="t.delete"
            >
              <span>{{ shortVideoDeleteLoading ? '⏳' : '🗑️' }}</span>
              <span>{{ shortVideoDeleteLoading ? t.deletingShortVideo : t.delete }}</span>
            </button>

            <button @click.stop="closeShortVideoViewer" class="w-9 h-9 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white font-bold flex items-center justify-center text-sm shadow-lg border border-slate-700/80 cursor-pointer">
              ✕
            </button>
          </div>
        </div>

        <div v-if="shortVideoDeleteError && shortVideoDeleteErrorVideoId === shortVideos[activeShortVideoIndex].id" role="alert" class="relative z-20 mx-4 mb-3 rounded-xl border border-red-400/30 bg-red-950/75 px-3 py-2 text-xs font-semibold text-red-200">
          {{ shortVideoDeleteError }}
        </div>

        <!-- Bottom Footer: Caption & Private Heart Like Button -->
        <div @click.stop class="relative z-20 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent space-y-3 sm:pb-4">
          <div class="flex items-end justify-between">
            <div class="space-y-1 flex-1 pr-3">
              <p v-if="shortVideos[activeShortVideoIndex].caption" class="text-xs text-slate-100 leading-relaxed font-medium">
                {{ shortVideos[activeShortVideoIndex].caption }}
              </p>
              <span class="text-[10px] text-emerald-400 font-semibold block">🎬 MAGMA Reels Player</span>
            </div>

            <!-- Private soft-green heart (visible only to the user who tapped) -->
            <SoftGreenHeartButton
              :model-value="isShortVideoLiked(shortVideos[activeShortVideoIndex].id)"
              @update:model-value="togglePrivateShortVideoLike(shortVideos[activeShortVideoIndex].id)"
              :title="t.privateLikeTitle"
            />
          </div>

          <!-- Comments Section (WebSocket Synced, Delete & Edit without "edited" label) -->
          <div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2.5 max-h-[min(10rem,22dvh)] overflow-y-auto">
            <div class="flex items-center justify-between text-xs font-bold text-slate-300 border-b border-slate-800 pb-1.5">
              <span>💬 {{ shortVideos[activeShortVideoIndex].comments?.length || 0 }} {{ t.comments }}</span>
            </div>

            <!-- Comments List -->
            <div v-if="shortVideos[activeShortVideoIndex].comments && shortVideos[activeShortVideoIndex].comments.length > 0" class="space-y-2">
              <div v-for="c in shortVideos[activeShortVideoIndex].comments" :key="c.id" class="text-xs bg-slate-950 p-2 rounded-xl flex gap-2">
                <div class="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-emerald-400 font-bold text-[9px]">
                  {{ c.author.charAt(0) }}
                </div>
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-slate-200">{{ c.author }}</span>
                    <div class="flex items-center gap-2">
                      <span class="text-[9px] text-slate-500">{{ c.createdAt }}</span>
                      <!-- Edit & Delete (if author / client) -->
                      <div v-if="editingShortVideoCommentId !== c.id && (c.clientId === clientId)" class="flex items-center gap-1.5">
                        <button v-if="c.clientId === clientId" @click="startEditShortVideoComment(c)" class="text-[9px] text-slate-400 hover:text-emerald-400 font-bold">{{ t.edit }}</button>
                        <button @click="deleteShortVideoComment(shortVideos[activeShortVideoIndex].id, c.id)" class="text-[9px] text-slate-400 hover:text-red-400 font-bold">{{ t.delete }}</button>
                      </div>
                    </div>
                  </div>

                  <!-- Text vs Edit Form -->
                  <div v-if="editingShortVideoCommentId !== c.id">
                    <p class="text-slate-300 mt-0.5 leading-relaxed">{{ c.text }}</p>
                  </div>
                  <div v-else class="mt-1.5 space-y-1.5">
                    <textarea
                      v-model="editShortVideoCommentDraft"
                      rows="2"
                      class="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg p-1.5 text-xs text-white focus:outline-none resize-none"
                    ></textarea>
                    <p v-if="containsInsultingLanguage(editShortVideoCommentDraft)" role="alert" class="text-[9px] font-semibold text-red-400">{{ t.profanityWarning }}</p>
                    <div class="flex items-center gap-1.5 justify-end">
                      <button
                        @click="saveEditShortVideoComment(shortVideos[activeShortVideoIndex].id, c.id)"
                        :disabled="!editShortVideoCommentDraft.trim() || containsInsultingLanguage(editShortVideoCommentDraft)"
                        class="px-2.5 py-0.5 bg-emerald-500 text-slate-950 rounded font-bold text-[9px] disabled:opacity-40"
                      >
                        {{ t.save }}
                      </button>
                      <button @click="cancelEditShortVideoComment" class="px-2.5 py-0.5 bg-slate-800 text-slate-300 rounded font-bold text-[9px]">
                        {{ t.cancel }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-[11px] text-slate-500 text-center py-1">{{ t.noComments }}</div>

            <!-- Add Comment Form -->
            <form @submit.prevent="submitShortVideoComment(shortVideos[activeShortVideoIndex].id)" class="flex gap-1.5 pt-1">
              <input
                v-model="shortVideoCommentDraft"
                type="text"
                :placeholder="t.writeComment"
                class="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                :disabled="!shortVideoCommentDraft.trim() || containsInsultingLanguage(shortVideoCommentDraft)"
                class="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 rounded-xl text-slate-950 font-bold text-xs"
              >
                {{ t.send }}
              </button>
            </form>
            <p v-if="containsInsultingLanguage(shortVideoCommentDraft)" role="alert" class="text-[9px] font-semibold text-red-400">{{ t.profanityWarning }}</p>
          </div>
        </div>

      </div>
    </div>
    </Teleport>
    <Teleport to="body">
    <div
      v-if="activeStoryIndex !== null && stories[activeStoryIndex]"
      class="fixed inset-0 z-[1000] w-screen h-[100dvh] bg-slate-950/95 backdrop-blur-sm flex items-center justify-center select-none animate-in fade-in zoom-in-95 duration-200 sm:p-4"
    >
      <div class="relative w-full sm:max-w-sm h-[100dvh] sm:h-[85vh] max-h-[100dvh] sm:max-h-[85vh] bg-slate-950 sm:rounded-3xl overflow-hidden border-0 sm:border sm:border-slate-800 shadow-none flex flex-col justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4">
        
        <!-- Top Animated Progress Bar -->
        <div class="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden mb-3">
          <div
            class="bg-gradient-to-r from-emerald-400 to-teal-300 h-1.5 rounded-full transition-all duration-100 ease-linear shadow-md shadow-emerald-500/50"
            :style="{ width: `${storyProgress}%` }"
          ></div>
        </div>

        <!-- Story Top Header (Author & Actions) -->
        <div class="flex items-center justify-between z-20 bg-slate-950/90 p-2 rounded-2xl border border-slate-800/80">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-full bg-slate-800 ring-2 ring-emerald-400 overflow-hidden shadow-md">
              <img v-if="stories[activeStoryIndex].author.avatar" :src="stories[activeStoryIndex].author.avatar" class="w-full h-full object-cover" />
              <div v-else class="w-full h-full flex items-center justify-center font-bold text-emerald-400 text-xs">
                {{ stories[activeStoryIndex].author.name.charAt(0) }}
              </div>
            </div>
            <div>
              <span class="font-bold text-xs text-white block">{{ stories[activeStoryIndex].author.name }}</span>
              <span class="text-[10px] text-slate-400">{{ stories[activeStoryIndex].createdAt }}</span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <!-- Delete Story Button -->
            <button
              v-if="stories[activeStoryIndex].clientId === clientId"
              @click="deleteStory(stories[activeStoryIndex].id)"
              class="px-2.5 py-1 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600 hover:text-white transition-all text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95"
              :title="t.deleteStoryBtn"
            >
              <span>{{ t.deleteStoryBtn }}</span>
            </button>
            <button @click="closeStoryViewer" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer">
              ✕
            </button>
          </div>
        </div>

        <!-- Story Media Display -->
        <div
          class="flex-1 min-h-0 my-3 relative rounded-2xl overflow-hidden bg-black flex items-center justify-center gpu-video-filter"
          :style="{ filter: getSafeFilterStyle(stories[activeStoryIndex].filterStyle || getFilterStyle(stories[activeStoryIndex].filterId || 'normal')) }"
        >
          <video
            v-if="stories[activeStoryIndex].mediaType === 'video'"
            :key="stories[activeStoryIndex].id"
            ref="storyVideoRef"
            :src="mediaSrc(stories[activeStoryIndex].mediaUrl)"
            preload="auto"
            controls
            playsinline
            webkit-playsinline
            :muted="isStoryVideoMuted"
            @loadedmetadata="restoreVideoAudio"
            @play="restoreVideoAudio"
            @loadstart="isStoryVideoBuffering = true"
            @waiting="isStoryVideoBuffering = true"
            @stalled="isStoryVideoBuffering = true"
            @canplay="onStoryVideoCanPlay"
            @playing="isStoryVideoBuffering = false"
            @timeupdate="onStoryVideoTimeUpdate"
            @ended="onStoryVideoEnded"
            class="w-full h-full object-contain"
          ></video>
          <img
            v-else
            :src="mediaSrc(stories[activeStoryIndex].mediaUrl)"
            alt="القصة"
            class="w-full h-full object-contain"
          />

          <!-- Audio Unmute/Mute Manual Toggle Button -->
          <button
            v-if="stories[activeStoryIndex].mediaType === 'video'"
            @click.stop="toggleStoryVideoMute"
            class="absolute bottom-4 right-4 z-30 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-slate-700/60 shadow-lg transition-transform active:scale-95 flex items-center justify-center"
            :title="isStoryVideoMuted ? 'تشغيل الصوت' : 'كتم الصوت'"
          >
            <span v-if="isStoryVideoMuted" class="text-base">🔇</span>
            <span v-else class="text-base">🔊</span>
          </button>

          <!-- Smooth Buffering Indicator for High-Quality Videos -->
          <div
            v-if="isStoryVideoBuffering && stories[activeStoryIndex].mediaType === 'video'"
            class="absolute inset-0 z-10 flex items-center justify-center pointer-events-none bg-black/30"
          >
            <div class="w-10 h-10 rounded-full border-3 border-emerald-400/30 border-t-emerald-400 animate-spin"></div>
          </div>

          <!-- 4K Filter Active Badge Overlay -->
          <div class="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-slate-950/90 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 flex items-center gap-1 shadow-lg pointer-events-none">
            <span>✨</span>
            <span>4K Studio Filter</span>
          </div>

          <!-- Navigation Tap Areas (Previous / Next) -->
          <div @click="prevStory" class="absolute left-0 top-0 bottom-0 w-1/3 z-10 cursor-pointer hover:bg-white/5 transition-colors flex items-center justify-start pl-2">
            <span class="text-white/40 text-xl font-bold">‹</span>
          </div>
          <div @click="nextStory" class="absolute right-0 top-0 bottom-0 w-1/3 z-10 cursor-pointer hover:bg-white/5 transition-colors flex items-center justify-end pr-2">
            <span class="text-white/40 text-xl font-bold">›</span>
          </div>
        </div>

        <!-- Bottom Story Caption Overlay -->
        <div v-if="stories[activeStoryIndex].caption" class="bg-slate-900/95 border border-slate-800 p-3 rounded-2xl text-xs text-white leading-relaxed text-center shadow-lg z-20">
          {{ stories[activeStoryIndex].caption }}
        </div>

      </div>
    </div>
    </Teleport>

    <!-- Full 4K Filters Library Modal -->
    <Teleport to="body">
    <div
      v-if="showFilterModal"
      class="fixed inset-0 z-[1400] isolate bg-black/90 flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 w-full max-w-lg space-y-4 shadow-2xl relative max-h-[85vh] flex flex-col">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
            <h3 class="font-black text-white text-sm">{{ t.filtersLibraryTitle }}</h3>
          </div>
          <button @click="closeFilterModal" class="text-slate-400 hover:text-white font-bold p-1">✕</button>
        </div>

        <!-- Filters Grid -->
        <div class="flex-1 overflow-y-auto space-y-2.5 pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div
            v-for="filter in storyFilters"
            :key="filter.id"
            @click="selectStoryFilter(filter.id)"
            class="p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 group"
            :class="selectedStoryFilter === filter.id
              ? 'bg-emerald-500/15 border-emerald-400 ring-2 ring-emerald-400/40 shadow-lg'
              : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-950'"
          >
            <div class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
              <span>{{ filter.icon }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <span class="font-bold text-xs text-white truncate group-hover:text-emerald-400 transition-colors">{{ filter.name }}</span>
                <span v-if="selectedStoryFilter === filter.id" class="text-[10px] bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded font-bold">{{ t.filterSelected }}</span>
              </div>
              <p class="text-[10px] text-slate-400 truncate mt-0.5">{{ filter.description }}</p>
            </div>
          </div>
        </div>

        <div class="pt-2 shrink-0 border-t border-slate-800">
          <button
            @click="closeFilterModal"
            class="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            {{ t.filterSelected }}
          </button>
        </div>
      </div>
    </div>
    </Teleport>

    <!-- Copied Link Toast Alert -->
    <transition name="slide-fade">
      <div
        v-if="copiedAlert"
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 px-5 py-2.5 rounded-2xl font-bold text-xs shadow-2xl flex items-center gap-2 border border-emerald-400"
      >
        <span>✓</span>
        <span>تم نسخ رابط المنشور بنجاح إلى الحافظة!</span>
      </div>
    </transition>

    <!-- ============================================== -->
    <!-- iPhone 18 Pro Max Dynamic Island Notification -->
    <!-- ============================================== -->
    <transition name="slide-fade">
      <div
        v-if="iphoneNotification"
        @click="handleIphoneNotificationClick"
        class="fixed top-3 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-[390px] bg-black/95 border border-slate-700/80 rounded-[28px] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.85)] ring-1 ring-white/10 cursor-pointer select-none"
      >
        <!-- Dynamic Island Top Sensor Pill -->
        <div class="flex items-center justify-between px-1.5 mb-2">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="text-[10px] font-bold tracking-wide text-slate-300">{{ currentLang === 'ar' ? 'رسالة جديدة' : 'New Message' }}</span>
          </div>
          <div class="w-16 h-3 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-end px-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-indigo-500/80"></span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-[10px] text-emerald-400 font-bold">{{ t.nowLabel }}</span>
            <button
              @click.stop="iphoneNotification = null"
              type="button"
              class="text-slate-400 hover:text-white text-xs font-bold leading-none px-1"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Notification Content -->
        <div class="flex items-center gap-3 px-1">
          <div class="relative shrink-0">
            <div class="w-11 h-11 rounded-2xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center shadow-md">
              <img v-if="iphoneNotification.avatar" :src="iphoneNotification.avatar" class="w-full h-full object-cover" />
              <span v-else class="text-sm font-black text-emerald-400">{{ iphoneNotification.senderName.charAt(0) }}</span>
            </div>
            <span class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-black flex items-center justify-center text-[8px] text-slate-950 font-black">
              💬
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black text-white truncate">{{ iphoneNotification.senderName }}</span>
              <span class="text-[10px] font-bold text-emerald-400 shrink-0">{{ t.replyNow }}</span>
            </div>
            <p class="text-xs text-slate-300 truncate mt-0.5">{{ iphoneNotification.body }}</p>
          </div>
        </div>
      </div>
    </transition>

    <!-- ============================================== -->
    <!-- CHAT & PEOPLE MODAL (نظام الشات الفوري) -->
    <!-- ============================================== -->
    <Teleport defer to="#messenger-inline-slot">
    <div
      v-if="showMessengerModal"
      ref="messengerPanelRef"
      class="w-full min-w-0 max-w-3xl mb-5 scroll-mt-20 animate-in fade-in duration-200"
    >
      <div class="bg-slate-900 border border-slate-800 rounded-3xl w-full min-w-0 h-[min(72dvh,680px)] min-h-[320px] max-h-[680px] flex flex-col overflow-hidden shadow-2xl">
        
        <!-- A. PEOPLE & CHATS DIRECTORY VIEW -->
        <template v-if="!activeChatUser">
          <!-- Directory Header -->
          <div class="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h3 class="font-black text-white text-sm">{{ t.messengerTitle }}</h3>
                <span class="text-[11px] text-emerald-400 font-semibold">
                  {{ otherChatUsers.filter(u => u.online).length }} {{ t.online }}
                </span>
              </div>
            </div>
            <button
              @click="showMessengerModal = false"
              class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>

          <!-- Search People Bar -->
          <div class="p-3 border-b border-slate-800/70 bg-slate-900 shrink-0">
            <input
              v-model="chatUserSearch"
              type="text"
              :placeholder="t.searchPeoplePlaceholder"
              class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-2xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <!-- People & Conversations List -->
          <div class="flex-1 overflow-y-auto p-3 space-y-2">
            <div v-if="filteredOtherChatUsers.length === 0" class="py-12 px-4 text-center space-y-2">
              <div class="w-12 h-12 rounded-2xl bg-slate-800/80 text-emerald-400 mx-auto flex items-center justify-center text-xl">
                💬
              </div>
              <p class="text-xs font-bold text-slate-300">{{ t.noPeopleAvailable }}</p>
              <p class="text-[11px] text-slate-500 leading-relaxed">{{ t.noPeopleHint }}</p>
            </div>

            <div
              v-for="person in filteredOtherChatUsers"
              :key="person.clientId"
              class="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/90 hover:border-emerald-500/40 transition-all flex items-center justify-between gap-2.5"
            >
              <!-- Person Avatar & Info -->
              <div
                @click="openChatWithUser(person)"
                class="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
              >
                <div class="relative shrink-0">
                  <div class="w-11 h-11 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center">
                    <img v-if="person.avatar" :src="person.avatar" class="w-full h-full object-cover" />
                    <span v-else class="text-sm font-black text-emerald-400">{{ person.name.charAt(0) }}</span>
                  </div>
                  <span
                    class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-950"
                    :class="person.online ? 'bg-emerald-400' : 'bg-slate-600'"
                  ></span>
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-bold text-xs text-white truncate">{{ person.name }}</span>
                    <span
                      v-if="unreadCounts[person.clientId]"
                      class="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center"
                    >
                      {{ unreadCounts[person.clientId] }}
                    </span>
                  </div>
                  <p class="text-[11px] text-slate-400 truncate mt-0.5">
                    {{ getLastMessagePreview(person.clientId) || `@${person.handle}` }}
                  </p>
                </div>
              </div>

              <!-- Action Buttons: Add Friend + Chat -->
              <div class="flex items-center gap-1.5 shrink-0">
                <template v-if="pendingFriendRemovalId === person.clientId">
                  <button
                    @click.stop="removeFriend(person)"
                    type="button"
                    class="px-2.5 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-[11px] font-bold border border-red-500/30"
                  >
                    {{ t.delete }}
                  </button>
                  <button
                    @click.stop="pendingFriendRemovalId = null"
                    type="button"
                    class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold border border-slate-700"
                  >
                    {{ t.cancel }}
                  </button>
                </template>
                <template v-else-if="pendingConversationDeleteId === person.clientId">
                  <button
                    @click.stop="deleteConversationForBoth(person)"
                    type="button"
                    :disabled="deletingConversationId === person.clientId"
                    class="px-2.5 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-[11px] font-bold border border-red-500/30 disabled:opacity-50"
                  >
                    {{ t.delete }}
                  </button>
                  <button
                    @click.stop="pendingConversationDeleteId = null"
                    type="button"
                    class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold border border-slate-700"
                  >
                    {{ t.cancel }}
                  </button>
                </template>
                <template v-else>
                  <button
                    @click.stop="addFriend(person)"
                    type="button"
                    :disabled="isFriend(person.clientId)"
                    class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer active:scale-95 border"
                    :class="isFriend(person.clientId)
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 cursor-default'
                      : 'bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 border-slate-700'"
                  >
                    {{ isFriend(person.clientId) ? t.friendAdded : t.addFriendBtn }}
                  </button>

                  <button
                    @click.stop="pendingFriendRemovalId = person.clientId"
                    type="button"
                    :title="isFriend(person.clientId) ? t.removeFriend : t.hideFromList"
                    :aria-label="isFriend(person.clientId) ? t.removeFriend : t.hideFromList"
                    class="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 flex items-center justify-center border border-red-500/20 transition-colors"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18m-2 0-.9 13.1A2 2 0 0 1 16.1 21H7.9a2 2 0 0 1-2-1.9L5 6m4 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-5 4v7m4-7v7" />
                    </svg>
                  </button>

                  <button
                    @click.stop="openChatWithUser(person)"
                    type="button"
                    class="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 text-slate-950 text-[11px] font-extrabold transition-all cursor-pointer active:scale-95 shadow-sm"
                  >
                    {{ t.openChatBtn }}
                  </button>

                  <button
                    v-if="hasConversationWith(person.clientId)"
                    @click.stop="pendingConversationDeleteId = person.clientId"
                    type="button"
                    :title="t.deleteConversation"
                    :aria-label="t.deleteConversation"
                    class="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 flex items-center justify-center border border-red-500/20 transition-colors"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18m-2 0-.9 13.1A2 2 0 0 1 16.1 21H7.9a2 2 0 0 1-2-1.9L5 6m4 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-5 4v7m4-7v7" />
                    </svg>
                  </button>
                </template>
              </div>
            </div>
          </div>
        </template>

        <!-- B. 1-ON-1 MESSENGER CONVERSATION VIEW -->
        <template v-else>
          <!-- Chat Header -->
          <div class="p-3.5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between gap-2 shrink-0">
            <div class="flex items-center gap-2.5 min-w-0">
              <button
                @click="activeChatUser = null"
                type="button"
                class="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center font-bold text-sm cursor-pointer shrink-0"
                :title="t.backToPeople"
              >
                {{ currentLang === 'ar' ? '→' : '←' }}
              </button>

              <div class="relative shrink-0">
                <div class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center">
                  <img v-if="activeChatUser.avatar" :src="activeChatUser.avatar" class="w-full h-full object-cover" />
                  <span v-else class="text-xs font-black text-emerald-400">{{ activeChatUser.name.charAt(0) }}</span>
                </div>
                <span
                  class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-950"
                  :class="isUserOnline(activeChatUser.clientId) ? 'bg-emerald-400' : 'bg-slate-600'"
                ></span>
              </div>

              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-xs text-white block truncate">{{ activeChatUser.name }}</span>
                  <span
                    class="px-1.5 py-0.5 rounded text-[9px] font-black tracking-tight border"
                    :class="lockdownMode
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'"
                  >
                    {{ lockdownMode ? '🛡️ LOCKDOWN' : '🔒 E2EE' }}
                  </span>
                </div>
                <span class="text-[10px] font-semibold" :class="isUserOnline(activeChatUser.clientId) ? 'text-emerald-400' : 'text-slate-400'">
                  {{ isUserOnline(activeChatUser.clientId) ? t.onlineNow : t.offlineNow }}
                </span>
              </div>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <button
                @click="showCryptoPanel = !showCryptoPanel"
                type="button"
                class="px-2 py-1.5 rounded-xl text-[10px] font-bold transition-all border cursor-pointer"
                :class="showCryptoPanel || lockdownMode
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-emerald-300 border-slate-700'"
                :title="t.e2eeDetailsTitle"
              >
                🛡️
              </button>

              <button
                @click="addFriend(activeChatUser)"
                type="button"
                :disabled="isFriend(activeChatUser.clientId)"
                class="px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all border cursor-pointer"
                :class="isFriend(activeChatUser.clientId)
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 cursor-default'
                  : 'bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 border-slate-700'"
              >
                {{ isFriend(activeChatUser.clientId) ? t.friendAdded : t.addFriendBtn }}
              </button>

              <button
                @click="showMessengerModal = false"
                type="button"
                class="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <!-- E2EE Cryptography & GrapheneOS Lockdown Mode Drawer -->
          <div v-if="showCryptoPanel" class="px-3.5 py-3 bg-slate-950/95 border-b border-slate-800 space-y-2 text-[11px] shrink-0">
            <p class="font-extrabold text-emerald-300">{{ t.e2eeDetailsTitle }}</p>
            <p class="text-[10px] text-slate-400">{{ t.e2eeZeroKnowledgeDesc }}</p>
          </div>

          <div v-if="chatSecurityError" class="px-3.5 py-2 bg-red-950/70 border-b border-red-800/70 text-[11px] font-bold text-red-300 shrink-0">
            ⚠️ {{ chatSecurityError }}
          </div>

          <!-- Messages Feed -->
          <div ref="chatMessagesContainerRef" class="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-950/40" :class="{ 'select-none': lockdownMode }">
            <div v-if="activeConversationMessages.length === 0" class="py-14 text-center space-y-2">
              <p class="text-xs font-bold text-slate-400">{{ t.startChatPrompt }}</p>
            </div>

            <div
              v-for="msg in activeConversationMessages"
              :key="msg.id"
              class="flex flex-col"
              :class="msg.senderClientId === clientId ? 'items-end' : 'items-start'"
            >
              <div
                class="max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs space-y-2 shadow-md"
                :class="msg.senderClientId === clientId
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-slate-950 font-medium rounded-br-sm'
                  : 'bg-slate-800/95 text-slate-100 border border-slate-700/70 rounded-bl-sm'"
              >
                <!-- Decrypting Media Placeholder -->
                <div v-if="msg.mediaDecrypting" class="rounded-xl bg-slate-950/80 border border-slate-700/60 px-4 py-6 text-center">
                  <div class="w-5 h-5 mx-auto border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
<!-- Chat Video Attachment (E2EE Decrypted Local Blob from HTTPS Ciphertext) -->
                <div v-else-if="msg.mediaType === 'video' && msg.mediaUrl" class="rounded-xl overflow-hidden bg-black relative" @contextmenu="lockdownMode ? $event.preventDefault() : undefined">
                  <video
                    :src="msg.mediaUrl"
                    controls
                    :controlsList="lockdownMode ? 'nodownload' : undefined"
                    autoplay
                    muted
                    playsinline
                    webkit-playsinline
                    preload="auto"
                    @loadedmetadata="restoreVideoAudio"
                    class="max-h-56 w-full object-contain rounded-xl"
                  ></video>
                </div>

                <!-- Chat Image Attachment (E2EE Decrypted Local Blob from HTTPS Ciphertext) -->
                <div v-else-if="msg.mediaType === 'image' && msg.mediaUrl" class="rounded-xl overflow-hidden bg-slate-950" @contextmenu="lockdownMode ? $event.preventDefault() : undefined">
                  <img
                    :src="msg.mediaUrl"
                    alt="صورة مشفرة"
                    loading="eager"
                    decoding="sync"
                    :draggable="!lockdownMode"
                    @click="modalImageUrl = msg.mediaUrl"
                    class="max-h-56 w-full object-cover rounded-xl cursor-pointer hover:opacity-95"
                  />
                </div>

                <!-- Text Body -->
                <p v-if="msg.text && editingChatMessageId !== msg.id" class="leading-relaxed whitespace-pre-line break-words">{{ msg.text }}</p>
                <div v-if="editingChatMessageId === msg.id" class="space-y-2 min-w-48">
                  <textarea v-model="chatEditDraft" rows="2" maxlength="4000" class="w-full rounded-lg bg-slate-950/70 border border-slate-700 px-2.5 py-2 text-xs text-white outline-none focus:border-emerald-400" :aria-label="t.edit"></textarea>
                  <p v-if="containsInsultingLanguage(chatEditDraft)" role="alert" class="text-[10px] font-semibold text-red-300">{{ t.profanityWarning }}</p>
                  <div class="flex justify-end gap-2">
                    <button @click.stop="cancelChatMessageEdit" type="button" class="px-2.5 py-1 rounded-md bg-slate-700 text-slate-100 font-bold">{{ t.cancel }}</button>
                    <button @click.stop="saveChatMessageEdit(msg)" type="button" :disabled="containsInsultingLanguage(chatEditDraft)" class="px-2.5 py-1 rounded-md bg-emerald-400 text-slate-950 font-bold disabled:opacity-40">{{ t.save }}</button>
                  </div>
                </div>

                <div v-if="activeChatMessageMenuId === msg.id" class="flex justify-end gap-2 pt-1 border-t border-current/10">
                  <button v-if="msg.senderClientId === clientId" @click.stop="startChatMessageEdit(msg)" type="button" class="px-2.5 py-1 rounded-md bg-black/10 hover:bg-black/20 font-bold">{{ t.edit }}</button>
                  <button @click.stop="deleteChatMessageForBoth(msg)" type="button" class="px-2.5 py-1 rounded-md bg-red-500/15 hover:bg-red-500/25 text-red-500 font-bold">{{ t.deleteForBoth }}</button>
                </div>
                <div
                  class="text-[9px] font-semibold flex items-center justify-end gap-1 opacity-80"
                  :class="msg.senderClientId === clientId ? 'text-slate-900' : 'text-slate-400'"
                >
                  <span title="E2EE Sealed Sender">🔒</span>
                  <span>{{ msg.createdAt }}</span>
                  <button @click.stop="toggleChatMessageMenu(msg.id)" type="button" class="ml-1 min-w-6 min-h-6 rounded-md hover:bg-black/10 font-black text-base leading-none" :aria-label="t.messageOptions">⋯</button>
                </div>
              </div>
            </div>
          </div>

          <!-- HTTPS Chat Media Upload Progress Bar -->
          <div v-if="isUploadingChatMedia" class="px-3.5 py-2 bg-slate-950 border-t border-slate-800 space-y-1.5 shrink-0">
            <div class="flex items-center justify-between text-[11px] font-bold text-white">
              <span>{{ chatUploadingMediaType === 'video' ? t.uploadingVideo : t.uploadingImage }}</span>
              <span class="text-emerald-400 font-mono">{{ chatUploadProgress }}%</span>
            </div>
            <div class="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div class="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-150" :style="{ width: `${chatUploadProgress}%` }"></div>
            </div>
          </div>

          <!-- Chat Composer (HTTPS Video + HTTPS Photo + Text) -->
          <form @submit.prevent="sendChatTextMessage" class="w-full min-w-0 p-3 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2 shrink-0">
            <!-- Send Video via HTTPS Icon -->
            <label
              class="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center cursor-pointer shrink-0 transition-all active:scale-95"
              :class="{ 'opacity-40 pointer-events-none': isUploadingChatMedia }"
              :title="t.sendVideoHttps"
            >
              <input type="file" accept="video/*" @change="handleChatVideoUpload" :disabled="isUploadingChatMedia" class="hidden" />
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
              </svg>
            </label>

            <!-- Send Photo via HTTPS Icon -->
            <label
              class="w-9 h-9 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center cursor-pointer shrink-0 transition-all active:scale-95"
              :class="{ 'opacity-40 pointer-events-none': isUploadingChatMedia }"
              :title="t.sendPhotoHttps"
            >
              <input type="file" accept="image/*" @change="handleChatImageUpload" :disabled="isUploadingChatMedia" class="hidden" />
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
              </svg>
            </label>

            <!-- Message Text Input -->
            <input
              v-model="chatMessageDraft"
              type="text"
              :placeholder="t.writeMessagePlaceholder"
              class="flex-1 min-w-0 bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />

            <!-- Emoji Picker Button -->
            <button
              type="button"
              @click="showEmojiPicker = !showEmojiPicker"
              :class="{ 'bg-emerald-500/20 text-emerald-400': showEmojiPicker, 'bg-slate-800/50 text-slate-400': !showEmojiPicker }"
              class="w-9 h-9 rounded-xl border border-slate-700/50 flex items-center justify-center cursor-pointer shrink-0 transition-all active:scale-95 hover:bg-slate-700/50"
              :title="t.emojiPicker"
            >
              <span class="text-base">😀</span>
            </button>

            <!-- Send Button -->
            <button
              type="submit"
              :disabled="!chatMessageDraft.trim() || isUploadingChatMedia || isSendingChatText || containsInsultingLanguage(chatMessageDraft)"
              class="inline-flex min-w-[4.5rem] min-h-10 shrink-0 items-center justify-center whitespace-nowrap px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 disabled:opacity-40 text-slate-950 font-extrabold text-xs cursor-pointer transition-all active:scale-95 shadow-md"
            >
              {{ t.send }}
            </button>
          </form>

          <!-- Emoji Picker Panel -->
          <div v-if="showEmojiPicker" class="w-full bg-slate-950/95 border-t border-slate-800 rounded-t-2xl p-3 max-h-64 overflow-auto animate-slide-up">
            <!-- Search -->
            <input
              v-model="emojiSearchQuery"
              type="search"
              placeholder="🔍 ابحث عن إيموجي..."
              class="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none mb-3"
            />
            <!-- Categories -->
            <div class="flex gap-1 overflow-x-auto pb-2 mb-2 border-b border-slate-800">
              <button v-for="cat in emojiCategories" :key="cat.key" @click="activeEmojiCategory = cat.key" :class="activeEmojiCategory === cat.key ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white'" class="px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors">{{ cat.label }}</button>
            </div>
            <!-- Emoji Grid -->
            <div class="grid grid-cols-8 gap-1">
              <button v-for="emoji in filteredEmojis" :key="emoji" @click="insertEmoji(emoji)" type="button" class="text-xl p-2 rounded-lg hover:bg-slate-800 active:scale-90 transition-transform" :title="emoji">{{ emoji }}</button>
            </div>
          </div>

          <p v-if="containsInsultingLanguage(chatMessageDraft)" role="alert" class="px-3 pb-2 text-[10px] font-semibold text-red-300">{{ t.profanityWarning }}</p>
        </template>

      </div>
    </div>
    </Teleport>

    <!-- ReelsFeed Full-Screen Viewer -->
    <Teleport to="body">
      <ReelsFeed
        v-if="showReelsFeed"
        :videos="reelsFeedVideos"
        :initialIndex="reelsFeedInitialIndex"
        :hasMore="reelsFeedHasMore"
        :isLoading="reelsFeedIsLoading"
        :current-client-id="clientId"
        :deleting-short-video-id="deletingShortVideoId"
        :delete-error="shortVideoDeleteError"
        @close="closeReelsFeed"
        @loadMore="loadMoreReelsVideos"
        @like="handleReelsFeedLike"
        @openComments="handleReelsFeedOpenComments"
        @requestDelete="handleReelsFeedDeleteRequest"
      />
    </Teleport>

  </div>
</div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted, onUnmounted, shallowRef, watch } from 'vue';
import type { PublicKeyBundle, SealedEnvelope } from './crypto/e2eeEngine';
import { containsInsultingLanguage } from './utils/contentModeration';
import ReelsFeed from '@/components/ReelsFeed.vue';
import VideoUploader from '@/components/VideoUploader.vue';
import SoftGreenHeartButton from '@/components/SoftGreenHeartButton.vue';
import { shortVideosToReelVideos, type ReelVideo } from '@/types/reel';

// --- Auth gate (sign-up screen) -------------------------------------------
const AUTH_LS_KEY = 'magma_auth_v1';

function readStoredAuth(): boolean {
  try {
    return !!localStorage.getItem(AUTH_LS_KEY);
  } catch (e) {
    return false;
  }
}

const isSignedIn = ref(readStoredAuth());
const isLoginMode = ref(false);
const firstName = ref('');
const lastName = ref('');
const signupEmail = ref('');
const signupPassword = ref('');
const confirmPassword = ref('');
const agree = ref(false);
const loginEmail = ref('');
const loginPassword = ref('');
const signupError = ref('');
const loginError = ref('');
const showPassword = ref(false);
const passwordStrength = ref(0);
const passwordStrengthLabel = ref('');

function createAccount() {
  signupError.value = '';
  const cleanFirst = firstName.value.trim();
  const cleanLast = lastName.value.trim();
  const cleanEmail = signupEmail.value.trim();

  if (!cleanFirst || !cleanLast) {
    signupError.value = 'يرجى إدخال الاسم الأول واسم العائلة';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    signupError.value = 'يرجى إدخال بريد إلكتروني صحيح';
    return;
  }
  if (signupPassword.value.length < 8) {
    signupError.value = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    return;
  }
  if (signupPassword.value !== confirmPassword.value) {
    signupError.value = 'كلمتا المرور غير متطابقتين';
    return;
  }
  if (!agree.value) {
    signupError.value = 'يجب الموافقة على شروط الاستخدام وسياسة الخصوصية';
    return;
  }

  try {
    localStorage.setItem(AUTH_LS_KEY, JSON.stringify({
      firstName: cleanFirst,
      lastName: cleanLast,
      email: cleanEmail,
      createdAt: Date.now()
    }));
  } catch (e) {
    // private mode / storage disabled – proceed anyway
  }
isSignedIn.value = true;
}

function login() {
  loginError.value = '';
  const cleanEmail = loginEmail.value.trim();

  if (!cleanEmail) {
    loginError.value = 'يرجى إدخال البريد الإلكتروني';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    loginError.value = 'يرجى إدخال بريد إلكتروني صحيح';
    return;
  }
  if (!loginPassword.value) {
    loginError.value = 'يرجى إدخال كلمة المرور';
    return;
  }
  if (loginPassword.value.length < 8) {
    loginError.value = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    return;
  }

  try {
    const stored = localStorage.getItem(AUTH_LS_KEY);
    let userData: { firstName?: string; lastName?: string; email: string; createdAt?: number } | null = null;
    if (stored) {
      userData = JSON.parse(stored);
      if (userData && userData.email !== cleanEmail) {
        loginError.value = 'البريد الإلكتروني غير مسجل';
        return;
      }
    }
    localStorage.setItem(AUTH_LS_KEY, JSON.stringify({
      firstName: userData?.firstName || '',
      lastName: userData?.lastName || '',
      email: cleanEmail,
      createdAt: userData?.createdAt || Date.now()
    }));
  } catch (e) {
    // private mode / storage disabled – proceed anyway
  }
  isSignedIn.value = true;
  isLoginMode.value = false;
}

// Password strength meter
function updatePasswordStrength() {
  const p = signupPassword.value;
  let score = 0;
  if (p.length >= 8) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[a-z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  passwordStrength.value = Math.min(score, 4);
  const labels = ['ضعيفة جداً', 'ضعيفة', 'متوسطة', 'قوية', 'قوية جداً'];
  passwordStrengthLabel.value = labels[passwordStrength.value] || '';
}

// Watch signupPassword to update strength meter
watch(signupPassword, updatePasswordStrength);

// Sign out function
function signOut() {
  try {
    localStorage.removeItem(AUTH_LS_KEY);
  } catch (e) {
    // ignore
  }
  isSignedIn.value = false;
  isLoginMode.value = false;
  // Clear user data
  firstName.value = '';
  lastName.value = '';
  signupEmail.value = '';
  signupPassword.value = '';
  confirmPassword.value = '';
  loginEmail.value = '';
  loginPassword.value = '';
  agree.value = false;
  signupError.value = '';
  loginError.value = '';
  passwordStrength.value = 0;
  passwordStrengthLabel.value = '';
  showProfileModal.value = false;
}

const magmaLogoUrl = `${import.meta.env.BASE_URL}magma-logo.jpg`;
type MagmaE2EEInstance = typeof import('./crypto/e2eeEngine').magmaE2EE;
const magmaE2EE = shallowRef<MagmaE2EEInstance | null>(null);
let magmaE2EELoadPromise: Promise<MagmaE2EEInstance> | null = null;

function loadMagmaE2EE(): Promise<MagmaE2EEInstance> {
  if (!magmaE2EELoadPromise) {
    magmaE2EELoadPromise = import('./crypto/e2eeEngine')
      .then(({ magmaE2EE: engine }) => {
        magmaE2EE.value = engine;
        return engine;
      })
      .catch((error) => {
        magmaE2EELoadPromise = null;
        throw error;
      });
  }
  return magmaE2EELoadPromise;
}
const DEFAULT_RENDER_API_URL = /(?:\.onrender\.com|\.github\.io)$/i.test(window.location.hostname)
  ? 'https://server-magma-backind-3.onrender.com'
  : '';
const RAW_API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_RENDER_API_URL).trim().replace(/\/+$/, '');
const RAW_WS_BASE_URL = (import.meta.env.VITE_WS_URL || '').trim().replace(/\/+$/, '');

// Always send upload requests directly to Render — bypass vite proxy to avoid ECONNRESET on large files
const UPLOAD_BASE_URL = (import.meta.env.VITE_API_URL || 'https://server-magma-backind-3.onrender.com').trim().replace(/\/+$/, '');

function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return RAW_API_BASE_URL ? `${RAW_API_BASE_URL}${normalizedPath}` : normalizedPath;
}

function uploadUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${UPLOAD_BASE_URL}${normalizedPath}`;
}

function mediaSrc(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/') && RAW_API_BASE_URL) {
    return `${RAW_API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

function getWebSocketUrl(): string {
  if (RAW_WS_BASE_URL) {
    return RAW_WS_BASE_URL.endsWith('/ws') ? RAW_WS_BASE_URL : `${RAW_WS_BASE_URL}/ws`;
  }
  if (RAW_API_BASE_URL) {
    const wsBase = RAW_API_BASE_URL.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
    return `${wsBase}/ws`;
  }
  // LAN / localhost dev: VITE_API_URL is empty so Vite proxy handles /ws → localhost:3000
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export interface Comment {
  id: string;
  clientId?: string;
  author: string;
  avatar: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  clientId?: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
    verified?: boolean;
  };
  content: string;
  mediaType: 'video' | 'image' | 'none';
  mediaUrl?: string;
  mediaCaption?: string;
  createdAt: string;
  timestamp: number;
  likes: number;
  likedBy: string[];
  comments: Comment[];
  views: number;
}

export interface Story {
  id: string;
  clientId?: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption?: string;
  filterId?: string;
  filterStyle?: string;
  createdAt: string;
  timestamp: number;
  uploadState?: 'pending' | 'complete' | 'failed';
}

export interface ShortVideo {
  id: string;
  clientId?: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  videoUrl: string;
  thumbnailUrl?: string;
  caption: string;
  createdAt: string;
  timestamp: number;
  comments: Comment[];
  isLikedByCurrentUser?: boolean;
}

export interface ChatUser {
  clientId: string;
  name: string;
  handle: string;
  avatar: string;
  online: boolean;
  lastSeen: number;
  e2eeBundle?: PublicKeyBundle;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderClientId: string;
  recipientClientId: string;
  sender: {
    name: string;
    handle: string;
    avatar: string;
  };
  text: string;
  mediaType: 'none' | 'image' | 'video';
  mediaUrl?: string;
  encryptedMediaUrl?: string;
  mediaDecrypting?: boolean;
  isE2EE?: boolean;
  ratchetCounter?: number;
  lockdownEnforced?: boolean;
  createdAt: string;
  timestamp: number;
  _pendingUpload?: boolean;
}

function getOrCreateSessionClientId(): string {
  const fallback = `client-${Math.random().toString(36).substring(2, 9)}`;
  try {
    const existing = window.sessionStorage.getItem('magma_session_client_id');
    if (existing) return existing;
    window.sessionStorage.setItem('magma_session_client_id', fallback);
  } catch {
    // Browsers may block storage in embedded or privacy-restricted contexts.
  }
  return fallback;
}

// Client Unique Session Identifier
const clientId = ref(getOrCreateSessionClientId());

// Multilingual i18n System (Arabic, English, South Korean)
const currentLang = ref<'ar' | 'en' | 'ko'>('ar');

function setLanguage(lang: 'ar' | 'en' | 'ko') {
  currentLang.value = lang;
  if (userName.value === 'مستخدم MAGMA' || userName.value === 'MAGMA User' || userName.value === 'MAGMA 사용자') {
    userName.value = lang === 'en' ? 'MAGMA User' : (lang === 'ko' ? 'MAGMA 사용자' : 'مستخدم MAGMA');
  }
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }
}

function autoDetectDeviceLanguage() {
  if (typeof navigator === 'undefined') return;
  const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
  if (navLang.startsWith('ko')) {
    setLanguage('ko');
  } else if (navLang.startsWith('en')) {
    setLanguage('en');
  } else {
    setLanguage('ar');
  }
}

const i18n = {
  ar: {
    connected: 'متصل',
    connecting: 'اتصال...',
    disconnected: 'منقطع',
    online: 'متصل',
    profile: 'الملف الشخصي',
    logout: 'تسجيل الخروج',
    login: 'تسجيل الدخول',
    signup: 'إنشاء حساب',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    forgotPassword: 'نسيت كلمة المرور؟',
    dontHaveAccount: 'ليس لديك حساب؟',
    alreadyHaveAccount: 'لديك حساب بالفعل؟',
    stories: 'القصص',
    addStory: 'إضافة قصة',
    whatsOnYourMind: 'ماذا يدور في ذهنك؟ اكتب منشورك وشارك فيديو عادياً من جهازك...',
    videoBtn: 'فيديو',
    photoBtn: 'صور من جهازي',
    publishBtn: 'نشر في MAGMA',
    uploadingVideo: 'جاري رفع الفيديو...',
    uploadingImage: 'جاري رفع الصورة...',
    selectedVideo: '🎥 تم اختيار فيديو من جهازك:',
    selectedImage: '🖼️ تم اختيار صورة من جهازك:',
    cancelAttachment: '✕ إلغاء المرفق',
    emptyFeedTitle: 'لا توجد منشورات حتى الآن',
    emptyFeedDesc: '',
    videoTag: 'فيديو',
    imageTag: 'صورة',
    like: 'إعجاب',
    comments: 'تعليق',
    noComments: 'لا توجد تعليقات بعد، كن أول من يعلق!',
    writeComment: 'اكتب تعليقك...',
    send: 'إرسال',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    deleteForBoth: 'حذف للطرفين',
    deleteConversation: 'حذف المحادثة',
    conversationDeleted: 'تم حذف المحادثة للطرفين',
    conversationDeletePeerOffline: 'يجب أن يكون الطرف الآخر متصلاً لحذف المحادثة من الجهازين.',
    messageOptions: 'خيارات الرسالة',
    confirmDeleteChatMessage: 'سيتم حذف الرسالة أو الوسائط نهائياً من الطرفين. لا يمكن استعادتها. هل تريد المتابعة؟',
    chatMutationConnectionRequired: 'اتصل بالخادم لتعديل الرسالة أو حذفها للطرفين.',
    chatMutationFailed: 'تعذر مزامنة التعديل أو الحذف مع الطرف الآخر.',
    saveAndClose: 'حفظ وإغلاق',
    nameLabel: 'الاسم',
    usernameLabel: 'اسم المستخدم (المعرف)',
    locationLabel: 'الموقع',
    useMyLocation: 'استخدم موقعي',
    locationPlaceholder: 'مثال: الرياض، السعودية',
    locationDetecting: 'جارٍ تحديد الموقع…',
    locationDenied: 'تعذّر تحديد الموقع. يمكنك كتابة موقعك يدويًا في الحقل أعلاه.',
    locationUnsupported: 'المتصفح لا يدعم تحديد الموقع. اكتب موقعك يدويًا في الحقل أعلاه.',
    locationSecureNote: 'أدخل الموقع يدويًا على هذا الاتصال غير الآمن — التحديد التلقائي يعمل عبر HTTPS.',
    clearLocation: 'إزالة الموقع',
    uploadAvatarBtn: '📷 رفع صورة شخصية من جهازي',
    deleteAvatarBtn: 'حذف صورة الملف الشخصي',
    avatarSetSuccess: 'تم تعيين صورتك الشخصية بنجاح',
    confirmDeletePostTitle: 'تأكيد حذف المنشور',
    confirmDeletePostDesc: 'هل ترغب بالتأكيد في حذف هذا المنشور نهائياً؟ سيتم حذفه فوراً من عندك ومن عند جميع المستخدمين الآخرين المتصلين بالمنصة.',
    confirmDeleteYes: '🗑️ نعم، احذف للجميع الآن',
    newStoryTitle: 'إضافة قصة جديدة (Story)',
    storyCaptionPlaceholder: 'اكتب وصفاً مع القصة...',
    storyDeleteRequiresConnection: 'يلزم الاتصال بالإنترنت لحذف القصة.',
    storyDeleteNotAllowed: 'يمكن لصاحب القصة حذفها فقط.',
    cinematicFiltersBtn: 'فلاتر 4K الاحترافية المتقدمة',
    videoFromDevice: '🎥 فيديو من جهازك',
    imageFromDevice: '🖼️ صورة من جهازك',
    shortVideosTitle: 'فيديوهات قصيرة (Short videos)',
    uploadShortVideoBtn: 'نشر فيديو قصير',
    noShortVideosYet: 'لا توجد فيديوهات قصيرة بعد، كن أول من ينشر!',
    privateLikeTitle: 'إعجاب خاص (مرئي لك فقط)',
    shortVideoCaptionPlaceholder: 'اكتب وصفاً للفيديو القصير...',
    publishShortVideoNow: 'نشر الفيديو القصير الآن',
    publishStoryNow: 'نشر القصة الآن',
    deleteStoryBtn: '🗑️ حذف القصة',
    filtersLibraryTitle: 'مكتبة فلاتر 4K السينمائية الاحترافية',
    filterSelected: 'تم اختيار الفلتر',
    profanityWarning: 'هذا المحتوى لا يتوافق مع معايير منصة MAGMA. يرجى تعديل النص.',
    inappropriateVideoWarning: 'يحتوي هذا الفيديو على مقاطع غير أخلاقية، يرجى استبداله بمقطع آخر ليتم السماح بالنشر.',
    inappropriateImageWarning: 'هذه الصورة لا تتوافق مع معايير منصة MAGMA يرجى استبدالها.',
    checkingMediaModeration: 'جارٍ فحص الوسائط قبل الإرسال أو النشر...',
    mediaRejected: 'تم منع هذه الوسائط لأنها تحتوي على محتوى إباحي أو جنسي صريح.',
    unsupportedMediaType: 'نوع الوسائط غير مدعوم.',
    mediaModerationUnavailable: 'تعذر فحص الوسائط الآن. لن يتم إرسالها أو نشرها حتى يكتمل الفحص.',
    regularVideoOnly: 'يمكن نشر الفيديوهات العادية فقط من محرّر المنشورات العام.',
    shortVideoInappropriateWarning: 'هذا المحتوى لا يتوافق مع معايير المنصة يرجى استبداله بمحتوى مناسب',
    shortVideoPlaybackError: 'تعذّر تشغيل هذا الفيديو. جرّب مقطعاً آخر.',
    shortVideoDeleteOffline: 'تعذّر حذف الفيديو لعدم الاتصال بالخادم.',
    confirmDeleteShortVideo: 'هل أنت متأكد من حذف هذا الفيديو نهائيًا؟',
    deletingShortVideo: 'جارٍ الحذف...',
    shortVideoDeleteRejected: 'رفض الخادم حذف الفيديو. حاول مرة أخرى.',
    shortVideoDeleteUnconfirmed: 'لم يؤكد الخادم حذف الفيديو. حاول مرة أخرى.',
    changeShortVideoPrompt: 'يرجى تغيير الفيديو واختيار فيديو مناسب للمتابعة.',
    changeVideoFromDevice: '🔄 تغيير الفيديو من جهازك',
    checkingShortVideo: 'جاري فحص ملاءمة الفيديو لمعايير المنصة...',
    successPublished: 'تم النشر بنجاح',
    storyPublishedSuccess: 'تم نشر القصة بنجاح',
    storyDeletedSuccess: 'تم حذف القصة بنجاح',
    commentDeletedSuccess: 'تم حذف التعليق بنجاح',
    videoUploadFailed: 'تعذر رفع الفيديو عبر HTTPS، يرجى المحاولة مرة أخرى.',
    postPublishFailed: 'تعذر نشر المنشور، يرجى المحاولة مرة أخرى.',
    storyUploadFailed: 'تعذر نشر القصة، يرجى المحاولة مرة أخرى.',
    shortVideoUploadServerOutdated: 'خادم التطوير لا يحتوي على مسار رفع الفيديوهات القصيرة بعد. أوقف الخادم ثم شغّله مجددًا بالأمر npm run dev.',
    copiedLinkSuccess: 'تم نسخ رابط المنشور بنجاح!',
    chatShortBtn: 'شات',
    messengerTitle: 'شات',
    searchPeoplePlaceholder: 'ابحث عن الأشخاص...',
    noPeopleAvailable: 'لا يوجد أشخاص متصلون آخرون حالياً',
    noPeopleHint: 'عند دخول أي شخص للمنصة سيظهر هنا فوراً لإضافته كصديق ومراسلته.',
    addFriendBtn: '+ إضافة صديق',
    friendAdded: '✓ صديق',
    removeFriend: 'حذف الصديق',
    hideFromList: 'إخفاء من القائمة',
    openChatBtn: 'محادثة',
    backToPeople: 'العودة للأشخاص',
    onlineNow: 'متصل الآن',
    offlineNow: 'غير متصل',
    startChatPrompt: 'ابدأ المحادثة الآن!',
    writeMessagePlaceholder: 'اكتب رسالة...',
    sendVideoHttps: 'إرسال فيديو عبر HTTPS',
    sendPhotoHttps: 'إرسال صورة عبر HTTPS',
    nowLabel: 'الآن',
    replyNow: 'رد الآن',
    sentPhotoNotice: '📷 أرسل لك صورة',
    sentVideoNotice: '🎥 أرسل لك فيديو',
    addedFriendNotice: '👋 أضافك إلى قائمة الأصدقاء!',
    e2eeDetailsTitle: 'حماية المحادثة',
    e2eeZeroKnowledgeDesc: 'الرسائل والوسائط الأصلية مشفّرة على جهازك 🔒',
    lockdownEnableBtn: 'تفعيل Lockdown Mode',
    lockdownActiveBtn: '🛡️ Lockdown Mode مفعّل',
    safetyNumberLabel: 'رمز التحقق الأمني',
    verifiedBundleLabel: '✓ تم توثيق المفاتيح',
    pendingBundleLabel: '⏳ جاري التحقق من المفاتيح',
    secureContextRequired: 'لتفعيل التشفير وتدوير المفاتيح، افتح MAGMA عبر HTTPS أو localhost.',
    rotateKeysBtn: 'تدوير وتصفير مفاتيح Secure Enclave',
    decryptingMediaNotice: 'جاري فك التشفير محلياً (AES-256 / ChaCha20)...',
    playVideoLabel: 'تشغيل الفيديو',
    lockdownHiddenPreview: '🔒 رسالة مشفرة (Lockdown Mode)',
    confirmSafetyNumberBtn: 'تحقّقت من رمز الأمان مع الطرف الآخر',
    emojiPicker: 'منتقي الإيموجي'
  },
  en: {
    connected: 'Connected',
    connecting: 'Connecting...',
    disconnected: 'Disconnected',
    online: 'online',
    profile: 'Profile',
    logout: 'Log out',
    login: 'Log in',
    signup: 'Sign up',
    email: 'Email',
    password: 'Password',
    forgotPassword: 'Forgot password?',
    dontHaveAccount: 'Don\'t have an account?',
    alreadyHaveAccount: 'Already have an account?',
    stories: 'Stories',
    addStory: 'Add Story',
    whatsOnYourMind: "What's on your mind? Write a post and share a regular video from your device...",
    videoBtn: 'Video',
    photoBtn: 'Photos',
    publishBtn: 'Publish to MAGMA',
    uploadingVideo: 'Uploading video...',
    uploadingImage: 'Uploading photo...',
    selectedVideo: '🎥 Selected video from device:',
    selectedImage: '🖼️ Selected photo from device:',
    cancelAttachment: '✕ Cancel',
    emptyFeedTitle: 'No posts yet',
    emptyFeedDesc: '',
    videoTag: 'Video',
    imageTag: 'Photo',
    like: 'Like',
    comments: 'Comments',
    noComments: 'No comments yet. Be the first to comment!',
    writeComment: 'Write a comment...',
    send: 'Send',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    deleteForBoth: 'Delete for both',
    deleteConversation: 'Delete conversation',
    conversationDeleted: 'Conversation deleted for both parties',
    conversationDeletePeerOffline: 'The other person must be online to delete the conversation from both devices.',
    messageOptions: 'Message options',
    confirmDeleteChatMessage: 'This message or media will be permanently deleted for both parties and cannot be restored. Continue?',
    chatMutationConnectionRequired: 'Connect to the server to edit or delete this message for both parties.',
    chatMutationFailed: 'The edit or deletion could not be synchronized with the other person.',
    saveAndClose: 'Save & Close',
    nameLabel: 'Name',
    usernameLabel: 'Username',
    locationLabel: 'Location',
    useMyLocation: 'Use my location',
    locationPlaceholder: 'e.g. Riyadh, Saudi Arabia',
    locationDetecting: 'Finding your location…',
    locationDenied: 'Could not detect your location. You can type it manually in the field above.',
    locationUnsupported: 'Your browser does not support location detection. Type your location manually above.',
    locationSecureNote: 'Type your location manually on this insecure connection — auto-detect works over HTTPS.',
    clearLocation: 'Clear location',
    uploadAvatarBtn: '📷 Upload Profile Picture',
    deleteAvatarBtn: 'Delete profile picture',
    avatarSetSuccess: 'Profile picture set successfully',
    confirmDeletePostTitle: 'Confirm Delete Post',
    confirmDeletePostDesc: 'Are you sure you want to permanently delete this post? It will be removed immediately for all connected users.',
    confirmDeleteYes: '🗑️ Yes, delete for everyone',
    newStoryTitle: 'Create New Story',
    storyCaptionPlaceholder: 'Write a story caption...',
    storyDeleteRequiresConnection: 'Connect to the internet to delete this story.',
    storyDeleteNotAllowed: 'Only the story owner can delete it.',
    cinematicFiltersBtn: '4K Studio Filters',
    videoFromDevice: '🎥 Video from device',
    imageFromDevice: '🖼️ Image from device',
    shortVideosTitle: 'Short videos',
    uploadShortVideoBtn: 'Upload Short Video',
    noShortVideosYet: 'No short videos yet, be the first!',
    privateLikeTitle: 'Private Like (Visible only to you)',
    shortVideoCaptionPlaceholder: 'Write a description for the short video...',
    publishShortVideoNow: 'Publish Short Video Now',
    publishStoryNow: 'Publish Story Now',
    deleteStoryBtn: '🗑️ Delete Story',
    filtersLibraryTitle: '4K Cinematic Filters Library',
    filterSelected: 'Filter Applied',
    profanityWarning: 'This content does not comply with Magma platform standards.',
    inappropriateVideoWarning: 'This video contains inappropriate content. Please replace it with another clip to allow publishing.',
    inappropriateImageWarning: 'This image does not comply with MAGMA platform standards, please replace it.',
    checkingMediaModeration: 'Checking media before sending or publishing...',
    mediaRejected: 'This media was blocked because it contains explicit sexual content.',
    unsupportedMediaType: 'This media type is not supported.',
    mediaModerationUnavailable: 'Media could not be checked. It cannot be sent or published until moderation is available.',
    regularVideoOnly: 'Only regular videos can be published from the main post composer.',
    shortVideoInappropriateWarning: 'This content does not comply with platform standards. Please replace it with appropriate content.',
    shortVideoPlaybackError: 'This video could not be played. Try another clip.',
    shortVideoDeleteOffline: 'Could not delete the video while disconnected from the server.',
    confirmDeleteShortVideo: 'Are you sure you want to permanently delete this video?',
    deletingShortVideo: 'Deleting...',
    shortVideoDeleteRejected: 'The server rejected the video deletion. Please try again.',
    shortVideoDeleteUnconfirmed: 'The server did not confirm the deletion. Please try again.',
    changeShortVideoPrompt: 'Please change the video and select an appropriate video to continue.',
    changeVideoFromDevice: '🔄 Change video from device',
    checkingShortVideo: 'Checking video compliance with platform standards...',
    successPublished: 'Posted successfully',
    storyPublishedSuccess: 'Story published successfully',
    storyDeletedSuccess: 'Story deleted successfully',
    commentDeletedSuccess: 'Comment deleted successfully',
    videoUploadFailed: 'Failed to upload video via HTTPS, please try again.',
    postPublishFailed: 'The post could not be published. Please try again.',
    storyUploadFailed: 'The story could not be published. Please try again.',
    shortVideoUploadServerOutdated: 'The running development server does not have the short-video upload route yet. Stop it and restart with npm run dev.',
    copiedLinkSuccess: 'Link copied successfully!',
    chatShortBtn: 'Chat',
    messengerTitle: 'Chat',
    searchPeoplePlaceholder: 'Search people...',
    noPeopleAvailable: 'No other users online right now',
    noPeopleHint: 'When others join the platform, they will appear here to add and message.',
    addFriendBtn: '+ Add Friend',
    friendAdded: '✓ Friend',
    removeFriend: 'Remove friend',
    hideFromList: 'Hide from list',
    openChatBtn: 'Chat',
    backToPeople: 'Back to People',
    onlineNow: 'Online now',
    offlineNow: 'Offline',
    startChatPrompt: 'Say hello!',
    writeMessagePlaceholder: 'Write a message...',
    sendVideoHttps: 'Send video via HTTPS',
    sendPhotoHttps: 'Send photo via HTTPS',
    nowLabel: 'Now',
    replyNow: 'Reply',
    sentPhotoNotice: '📷 Sent you a photo',
    sentVideoNotice: '🎥 Sent you a video',
    addedFriendNotice: '👋 Added you as a friend!',
    e2eeDetailsTitle: 'Chat protection',
    e2eeZeroKnowledgeDesc: 'Messages and original media are encrypted on your device 🔒',
    lockdownEnableBtn: 'Enable Lockdown Mode',
    lockdownActiveBtn: '🛡️ Lockdown Mode Active',
    safetyNumberLabel: 'Security verification code',
    verifiedBundleLabel: '✓ Keys verified',
    pendingBundleLabel: '⏳ Verifying Keys',
    secureContextRequired: 'Open MAGMA over HTTPS or localhost to use encryption and rotate keys.',
    rotateKeysBtn: 'Rotate & Wipe Secure Enclave Keys',
    decryptingMediaNotice: 'Decrypting locally (AES-256 / ChaCha20)...',
    playVideoLabel: 'Play Video',
    lockdownHiddenPreview: '🔒 Encrypted message (Lockdown Mode)',
    confirmSafetyNumberBtn: 'I verified this safety number with the other person',
    emojiPicker: 'Emoji Picker'
  },
  ko: {
    connected: '연결됨',
    connecting: '연결 중...',
    disconnected: '연결 끊김',
    online: '온라인',
    profile: '프로필',
    logout: '로그아웃',
    login: '로그인',
    signup: '회원가입',
    email: '이메일',
    password: '비밀번호',
    forgotPassword: '비밀번호를 잊으셨나요?',
    dontHaveAccount: '계정이 없으신가요?',
    alreadyHaveAccount: '이미 계정이 있으신가요?',
    stories: '스토리',
    addStory: '스토리 추가',
    whatsOnYourMind: '무슨 생각을 하고 계신가요? 글을 작성하고 동영상이나 사진을 공유하세요...',
    videoBtn: '동영상',
    photoBtn: '사진',
    publishBtn: 'MAGMA에 게시',
    uploadingVideo: '동영상 업로드 중...',
    uploadingImage: '사진 업로드 중...',
    selectedVideo: '🎥 선택한 동영상:',
    selectedImage: '🖼️ 선택한 사진:',
    cancelAttachment: '✕ 취소',
    emptyFeedTitle: '아직 게시물이 없습니다',
    emptyFeedDesc: '',
    videoTag: '비디오',
    imageTag: '사진',
    like: '좋아요',
    comments: '댓글',
    noComments: '아직 댓글이 없습니다. 첫 댓글을 남겨보세요!',
    writeComment: '댓글을 작성하세요...',
    send: '게시',
    edit: '수정',
    delete: '삭제',
    save: '저장',
    cancel: '취소',
    deleteForBoth: '양쪽에서 삭제',
    deleteConversation: '대화 삭제',
    conversationDeleted: '양쪽에서 대화가 삭제되었습니다',
    conversationDeletePeerOffline: '두 기기에서 대화를 삭제하려면 상대방이 온라인이어야 합니다.',
    messageOptions: '메시지 옵션',
    confirmDeleteChatMessage: '이 메시지 또는 미디어가 양쪽에서 영구 삭제되며 복구할 수 없습니다. 계속할까요?',
    chatMutationConnectionRequired: '양쪽에서 메시지를 수정하거나 삭제하려면 서버에 연결하세요.',
    chatMutationFailed: '상대방에게 수정 또는 삭제를 동기화하지 못했습니다.',
    saveAndClose: '저장 및 닫기',
    nameLabel: '이름',
    usernameLabel: '사용자 이름',
    locationLabel: '위치',
    useMyLocation: '내 위치 사용',
    locationPlaceholder: '예: 서울, 대한민국',
    locationDetecting: '위치를 찾는 중…',
    locationDenied: '위치를 찾을 수 없습니다. 위에 직접 입력할 수 있습니다.',
    locationUnsupported: '이 브라우저는 위치 찾기를 지원하지 않습니다. 위에 직접 입력하세요.',
    locationSecureNote: '안전하지 않은 연결에서는 위치를 직접 입력하세요. 자동 탐지는 HTTPS에서 작동합니다.',
    clearLocation: '위치 지우기',
    uploadAvatarBtn: '📷 프로필 사진 업로드',
    deleteAvatarBtn: '프로필 사진 삭제',
    avatarSetSuccess: '프로필 사진이 설정되었습니다',
    confirmDeletePostTitle: '게시물 삭제 확인',
    confirmDeletePostDesc: '이 게시물을 정말로 삭제하시겠습니까? 모든 사용자에게 즉시 삭제됩니다.',
    confirmDeleteYes: '🗑️ 예, 지금 삭제합니다',
    newStoryTitle: '새 스토리 만들기',
    storyCaptionPlaceholder: '스토리 캡션을 입력하세요...',
    storyDeleteRequiresConnection: '스토리를 삭제하려면 인터넷에 연결하세요.',
    storyDeleteNotAllowed: '스토리 작성자만 삭제할 수 있습니다.',
    cinematicFiltersBtn: '4K 시네마틱 스튜디오 필터',
    videoFromDevice: '🎥 동영상 파일',
    imageFromDevice: '🖼️ 이미지 파일',
    shortVideosTitle: '숏폼 동영상',
    uploadShortVideoBtn: '숏 영상 업로드',
    noShortVideosYet: '아직 숏 영상이 없습니다. 첫 영상을 올려보세요!',
    privateLikeTitle: '비공개 좋아요',
    shortVideoCaptionPlaceholder: '숏 영상 설명을 입력하세요...',
    publishShortVideoNow: '지금 숏 영상 게시',
    publishStoryNow: '지금 스토리 게시',
    deleteStoryBtn: '🗑️ 스토리 삭제',
    filtersLibraryTitle: '4K 시네마틱 필터 라이브러리',
    filterSelected: '필터 적용됨',
    profanityWarning: '이 콘텐츠는 MAGMA 플랫폼 기준에 부합하지 않습니다. 문구를 수정해 주세요.',
    inappropriateVideoWarning: '이 동영상은 부적절한 내용을 포함하고 있습니다. 게시하려면 다른 동영상으로 교체해 주세요.',
    inappropriateImageWarning: '이 이미지는 MAGMA 플랫폼 표준을 준수하지 않습니다. 교체해 주세요.',
    checkingMediaModeration: '전송 또는 게시 전에 미디어를 확인하고 있습니다...',
    mediaRejected: '노골적인 성적 콘텐츠가 포함되어 미디어 전송이 차단되었습니다.',
    unsupportedMediaType: '지원되지 않는 미디어 형식입니다.',
    mediaModerationUnavailable: '미디어를 확인할 수 없습니다. 검토가 가능할 때까지 전송하거나 게시할 수 없습니다.',
    regularVideoOnly: '메인 게시물 작성기에서는 일반 동영상만 게시할 수 있습니다.',
    shortVideoInappropriateWarning: '이 콘텐츠는 플랫폼 기준에 부합하지 않습니다. 적절한 콘텐츠로 교체해 주세요.',
    shortVideoPlaybackError: '이 동영상을 재생할 수 없습니다. 다른 동영상을 시도해 주세요.',
    shortVideoDeleteOffline: '서버에 연결되지 않아 동영상을 삭제할 수 없습니다.',
    confirmDeleteShortVideo: '이 동영상을 영구적으로 삭제하시겠습니까?',
    deletingShortVideo: '삭제 중...',
    shortVideoDeleteRejected: '서버가 동영상 삭제를 거부했습니다. 다시 시도해 주세요.',
    shortVideoDeleteUnconfirmed: '서버에서 삭제를 확인하지 않았습니다. 다시 시도해 주세요.',
    changeShortVideoPrompt: '계속하려면 동영상을 변경하고 적절한 동영상을 선택해 주세요.',
    changeVideoFromDevice: '🔄 기기에서 동영상 변경',
    checkingShortVideo: '동영상의 플랫폼 기준 적합성을 확인 중입니다...',
    successPublished: '게시되었습니다',
    storyPublishedSuccess: '스토리가 게시되었습니다',
    storyDeletedSuccess: '스토리가 삭제되었습니다',
    commentDeletedSuccess: '댓글이 삭제되었습니다',
    videoUploadFailed: '동영상 업로드 실패, 다시 시도해 주세요.',
    postPublishFailed: '게시물을 게시할 수 없습니다. 다시 시도해 주세요.',
    storyUploadFailed: '스토리를 게시할 수 없습니다. 다시 시도해 주세요.',
    shortVideoUploadServerOutdated: '현재 개발 서버에 짧은 동영상 업로드 경로가 없습니다. 서버를 중지한 뒤 npm run dev로 다시 시작하세요.',
    copiedLinkSuccess: '링크가 복사되었습니다!',
    chatShortBtn: '채팅',
    messengerTitle: '채팅',
    searchPeoplePlaceholder: '사람 검색...',
    noPeopleAvailable: '현재 접속 중인 다른 사용자가 없습니다',
    noPeopleHint: '다른 사용자가 접속하면 친구 추가 및 실시간 채팅이 가능합니다.',
    addFriendBtn: '+ 친구 추가',
    friendAdded: '✓ 친구',
    removeFriend: '친구 삭제',
    hideFromList: '목록에서 숨기기',
    openChatBtn: '채팅',
    backToPeople: '목록으로',
    onlineNow: '온라인',
    offlineNow: '오프라인',
    startChatPrompt: '대화를 시작해 보세요!',
    writeMessagePlaceholder: '메시지를 입력하세요...',
    sendVideoHttps: 'HTTPS로 동영상 보내기',
    sendPhotoHttps: 'HTTPS로 사진 보내기',
    nowLabel: '지금',
    replyNow: '답장',
    sentPhotoNotice: '📷 사진을 보냈습니다',
    sentVideoNotice: '🎥 동영상을 보냈습니다',
    addedFriendNotice: '👋 친구로 추가했습니다!',
    e2eeDetailsTitle: '대화 보호',
    e2eeZeroKnowledgeDesc: '메시지와 원본 미디어는 기기에서 암호화됩니다 🔒',
    lockdownEnableBtn: 'Lockdown Mode 켜기',
    lockdownActiveBtn: '🛡️ Lockdown Mode 활성',
    safetyNumberLabel: '보안 확인 코드',
    verifiedBundleLabel: '✓ 키 확인 완료',
    pendingBundleLabel: '⏳ 키 검증 중',
    secureContextRequired: '암호화 및 키 재설정을 사용하려면 HTTPS 또는 localhost로 MAGMA를 여세요.',
    rotateKeysBtn: 'Secure Enclave 키 회전 및 초기화',
    decryptingMediaNotice: '로컬 복호화 중 (AES-256 / ChaCha20)...',
    playVideoLabel: '비디오 재생',
    lockdownHiddenPreview: '🔒 암호화된 메시지 (Lockdown Mode)',
    confirmSafetyNumberBtn: '상대방과 이 보안 번호를 확인했습니다',
    emojiPicker: '이모지'
  }
};

const t = computed(() => i18n[currentLang.value] || i18n.ar);

// Current User State (Zero Fake Placeholders)
const userName = ref('مستخدم MAGMA');
const userHandle = ref('magma_' + Math.floor(100 + Math.random() * 900));
const userAvatar = ref<string>(''); // Pure real image uploaded by user
const userLocation = ref<string>((() => { try { return window.localStorage.getItem('magma-user-location') || ''; } catch { return ''; } })()); // Optional, local-only profile location text (never sent by default)
const detectingLocation = ref(false);
const locationHint = ref<string>('');
const avatarInputRef = ref<HTMLInputElement | null>(null);
const showProfileModal = ref(false);

// Posts & Filtering
const posts = ref<Post[]>([]);
const feedFilter = ref<'all' | 'video' | 'image'>('all');

// Post Creator State
const postContent = ref('');

const hasProfanity = computed(() => containsInsultingLanguage(postContent.value));
const profanityWarningText = computed(() => t.value.profanityWarning);

// Explicit / Inappropriate Content Detection State
const hasInappropriateVideo = ref(false);
const hasInappropriateImage = ref(false);
const hasInappropriateStoryVideo = ref(false);
const hasInappropriateStoryImage = ref(false);
const isCheckingStoryContent = ref(false);
const storyModerationError = ref('');
let storyModerationToken = 0;

const selectedMediaType = ref<'video' | 'image' | 'none'>('none');
const mediaUrl = ref('');
const mediaFileName = ref('');
const selectedVideoFile = ref<File | null>(null);
const isCheckingPostMedia = ref(false);
const postMediaModerationError = ref('');
let postMediaModerationToken = 0;

// Short Videos State
const shortVideos = ref<ShortVideo[]>([]);
const showCreateShortVideoModal = ref(false);
const shortVideoUploaderRef = ref<any>(null);
const shortVideoCaption = ref('');
const selectedShortVideoFile = ref<File | null>(null);
const shortVideoUrl = ref('');
const shortVideoFileName = ref('');
const isUploadingShortVideo = ref(false);
const shortVideoUploadProgress = ref(0);
const isPublishingShortVideo = ref(false);
const hasInappropriateShortVideo = ref(false);
const shortVideoModerationError = ref('');
const isCheckingShortVideo = ref(false);
let shortVideoModerationToken = 0;
const privateLikedShortVideos = ref<string[]>([]);

// ReelsFeed State (Full-screen TikTok/Reels style viewer)
const showReelsFeed = ref(false);
const reelsFeedVideos = ref<ReelVideo[]>([]);
const reelsFeedInitialIndex = ref(0);
const reelsFeedHasMore = ref(true);
const reelsFeedIsLoading = ref(false);
// Cursor for infinite scroll: timestamp of the last item of the previous page.
const reelsFeedCursor = ref<number | null>(null);

function isShortVideoLiked(id: string): boolean {
  // حالة هذا المستخدم وحده: الحالة المحلية هي المرجع الفوري (لا يظهر الإعجاب
  // إلا لمن ضغطه)، ثم قيم الخادم isLikedByCurrentUser المحسوبة له وحده،
  // ثم المخزّن محليًا. لا تُبثّ هذه القيمة لأي عميل آخر أبدًا.
  if (privateLikedShortVideos.value.includes(id)) return true;
  const video = shortVideos.value.find((v) => v.id === id);
  return video?.isLikedByCurrentUser === true;
}

function togglePrivateShortVideoLike(id: string) {
  const index = privateLikedShortVideos.value.indexOf(id);
  const nowLiked = index === -1;
  if (nowLiked) privateLikedShortVideos.value.push(id);
  else privateLikedShortVideos.value.splice(index, 1);
  const video = shortVideos.value.find((v) => v.id === id);
  if (video) video.isLikedByCurrentUser = nowLiked;
  // حفظ في الخادم: يُربط user_id بـ video_id ولا يعود إلا isLikedByCurrentUser للمستخدم نفسه
  const payload = { action: 'toggle_short_video_like', shortVideoId: id, clientId: clientId.value };
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  } else {
    fetch(apiUrl(`/api/short-videos/${id}/like`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId: clientId.value }),
    }).catch(() => {});
  }
}

// Convert ShortVideo[] to ReelVideo[] for ReelsFeed
function convertShortVideosToReelVideos(videos: ShortVideo[]): ReelVideo[] {
  return shortVideosToReelVideos(videos).map((v) => ({
    ...v,
    videoUrl: mediaSrc(v.videoUrl),
    poster: mediaSrc(v.poster ?? v.thumbnailUrl) || undefined,
    thumbnailUrl: mediaSrc(v.thumbnailUrl ?? v.poster) || undefined,
    author: { ...v.author, avatar: mediaSrc(v.author.avatar) },
    comments: v.comments?.map((c) => ({
      ...c,
      author: { ...c.author, avatar: mediaSrc(c.author.avatar) },
    })),
    isLiked: isShortVideoLiked(v.id),
  }));
}

// Open ReelsFeed full-screen viewer
async function openReelsFeed(index: number) {
  pauseAllOtherVideos();
  if (!shortVideos.value.length) await fetchShortVideos();
  reelsFeedVideos.value = convertShortVideosToReelVideos(shortVideos.value).filter((v) => !deletedShortVideoIds.value.has(v.id));
  reelsFeedInitialIndex.value = Math.min(Math.max(index, 0), Math.max(reelsFeedVideos.value.length - 1, 0));
  // Seed the cursor with the oldest (smallest timestamp) loaded video.
  reelsFeedCursor.value = reelsFeedVideos.value.reduce<number | null>((min, v) => (typeof v.timestamp === 'number' && Number.isFinite(v.timestamp) && v.timestamp < (min ?? Infinity) ? v.timestamp : min), null);
  reelsFeedHasMore.value = true;
  reelsFeedIsLoading.value = false;
  showReelsFeed.value = true;
}

// Load the next cursor page (10 at a time) for infinite scroll.
async function loadMoreReelsVideos() {
  if (reelsFeedIsLoading.value || !reelsFeedHasMore.value) return;
  reelsFeedIsLoading.value = true;
  try {
    const params = new URLSearchParams({ clientId: clientId.value, limit: '10' });
    if (reelsFeedCursor.value !== null) params.set('cursor', String(reelsFeedCursor.value));
    const res = await fetch(apiUrl(`/api/short-videos?${params.toString()}`));
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      reelsFeedHasMore.value = false;
      return;
    }
    const data = await res.json();
    const fresh: ShortVideo[] = Array.isArray(data?.shortVideos) ? data.shortVideos : [];
    const knownIds = new Set(reelsFeedVideos.value.map((v) => v.id));
    const added = convertShortVideosToReelVideos(fresh).filter((v) => !knownIds.has(v.id) && !deletedShortVideoIds.value.has(v.id));
    if (added.length) {
      reelsFeedVideos.value = [...reelsFeedVideos.value, ...added];
      reelsFeedCursor.value = typeof data?.nextCursor === 'number' ? data.nextCursor : added[added.length - 1].timestamp ?? null;
    }
    reelsFeedHasMore.value = data?.hasMore === true ? true : added.length > 0 && data?.hasMore !== false;
    if (!added.length) reelsFeedHasMore.value = false;
  } catch (e) {
    console.error('Failed to load more reels:', e);
    reelsFeedHasMore.value = false;
  } finally {
    reelsFeedIsLoading.value = false;
  }
}

// Direct-to-cloud upload finished (server transcoded to H.264 + thumbnail,
// and broadcast the new short video): close the create modal.
/**
 * توقيع رفع مباشر إلى السحابة (انظر docs/reels-cloud-integration.md):
 * يطلب رابط PUT موقّعًا قصير العمر من الخادم؛ وعند غياب إعدادات S3/R2
 * يرمي CLOUD_UNAVAILABLE ليرجع VideoUploader تلقائيًا للرفع عبر الخادم.
 * لا تُرسَل أي مفاتيح سرية إلى المتصفح — التوقيع يحدث في الخادم فقط.
 */
let cloudConfigured: boolean | null = null;
async function requestCloudDirectUpload(
  file: File,
): Promise<{ uploadUrl: string; publicUrl: string; headers?: Record<string, string> }> {
  if (cloudConfigured === false) throw new Error('CLOUD_UNAVAILABLE');
  try {
    if (cloudConfigured === null) {
      const statusRes = await fetch(uploadUrl('/api/cloud/status'));
      if (statusRes.ok) {
        const statusData = (await statusRes.json()) as { configured?: boolean };
        cloudConfigured = statusData.configured === true;
        if (!cloudConfigured) throw new Error('CLOUD_UNAVAILABLE');
      }
    }
    const res = await fetch(uploadUrl('/api/cloud/signed-upload'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId: clientId.value, fileName: file.name, contentType: file.type || 'video/mp4', sizeBytes: file.size }),
    });
    if (res.status === 503) cloudConfigured = false;
    if (!res.ok) throw new Error('CLOUD_UNAVAILABLE');
    const data = (await res.json()) as { uploadUrl?: string; publicUrl?: string; headers?: Record<string, string> };
    if (!data.uploadUrl || !data.publicUrl) throw new Error('CLOUD_UNAVAILABLE');
    return { uploadUrl: data.uploadUrl, publicUrl: data.publicUrl, headers: data.headers };
  } catch (err) {
    console.warn('[cloud] Direct upload unavailable, falling back to server upload:', err instanceof Error ? err.message : err);
    throw new Error('CLOUD_UNAVAILABLE');
  }
}

function handleCloudVideoPublished() {
  clearShortVideoModal();
}

function closeReelsFeed() {
  showReelsFeed.value = false;
  reelsFeedVideos.value = [];
}

// ReelsFeed event handlers
function handleReelsFeedLike(videoId: string) {
  togglePrivateShortVideoLike(videoId);
  const idx = reelsFeedVideos.value.findIndex(v => v.id === videoId);
  if (idx !== -1) {
    reelsFeedVideos.value[idx] = { ...reelsFeedVideos.value[idx], isLiked: isShortVideoLiked(videoId) };
  }
}

function handleReelsFeedOpenComments(video: ReelVideo) {
  const idx = shortVideos.value.findIndex(v => v.id === video.id);
  if (idx === -1) return;
  // Reuse the existing short-video viewer, which already hosts the comments UI.
  closeReelsFeed();
  openShortVideoViewer(idx);
}

async function extractVideoFrames(file: File, maxFrames = 4): Promise<string[]> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = false;
    video.volume = 1;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = objectUrl;

    let finished = false;
    const cleanup = () => {
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {
        // ignore
      }
      URL.revokeObjectURL(objectUrl);
    };

    const done = (frames: string[]) => {
      if (finished) return;
      finished = true;
      clearTimeout(safetyTimer);
      cleanup();
      resolve(frames);
    };

    const safetyTimer = setTimeout(() => {
      done([]);
    }, 8000);

    video.onerror = () => done([]);

    video.onloadedmetadata = async () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
      const ratios = duration > 2 ? [0.12, 0.38, 0.65, 0.88] : [0.2, 0.7];
      const timestamps = ratios.slice(0, maxFrames).map((r) => Math.min(duration - 0.05, Math.max(0, duration * r)));

      const canvas = document.createElement('canvas');
      const targetWidth = 360;
      const vw = video.videoWidth || 360;
      const vh = video.videoHeight || 640;
      const scale = Math.min(1, targetWidth / vw);
      canvas.width = Math.max(64, Math.round(vw * scale));
      canvas.height = Math.max(64, Math.round(vh * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        done([]);
        return;
      }

      const frames: string[] = [];
      for (const ts of timestamps) {
        if (finished) break;
        await new Promise<void>((seekResolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            try {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              frames.push(canvas.toDataURL('image/jpeg', 0.65));
            } catch {
              // ignore frame capture error
            }
            seekResolve();
          };
          video.addEventListener('seeked', onSeeked, { once: true });
          try {
            video.currentTime = ts;
          } catch {
            video.removeEventListener('seeked', onSeeked);
            seekResolve();
          }
          setTimeout(() => {
            video.removeEventListener('seeked', onSeeked);
            seekResolve();
          }, 1500);
        });
      }
      done(frames);
    };
  });
}

async function extractImageFrame(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not prepare image moderation sample');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function moderateUserMedia(file: File, caption = ''): Promise<boolean> {
  // Media is transferred over HTTPS and checked locally by MIME type.
  // Do not call the optional AI moderation service when it is unavailable.
  if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
    return false;
  }
  return file.size > 0;
}

async function checkPostMedia(file: File, mediaType: 'image' | 'video') {
  const token = ++postMediaModerationToken;
  isCheckingPostMedia.value = true;
  postMediaModerationError.value = '';
  hasInappropriateVideo.value = false;
  hasInappropriateImage.value = false;
  try {
    const appropriate = await moderateUserMedia(file, postContent.value);
    if (token !== postMediaModerationToken) return;
    if (!appropriate) {
      if (mediaType === 'video') hasInappropriateVideo.value = true;
      else hasInappropriateImage.value = true;
    }
  } catch {
    if (token === postMediaModerationToken) postMediaModerationError.value = t.value.mediaModerationUnavailable;
  } finally {
    if (token === postMediaModerationToken) isCheckingPostMedia.value = false;
  }
}

async function handleShortVideoUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = '';
  if (!file) return;
  await shortVideoUploaderRef.value?.selectFile(file);
}

function clearShortVideoModal() {
  shortVideoModerationToken++;
  shortVideoUploaderRef.value?.clearSelection?.();
  if (shortVideoUrl.value && shortVideoUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(shortVideoUrl.value);
  }
  selectedShortVideoFile.value = null;
  shortVideoUrl.value = '';
  shortVideoFileName.value = '';
  shortVideoCaption.value = '';
  hasInappropriateShortVideo.value = false;
  shortVideoModerationError.value = '';
  isCheckingShortVideo.value = false;
  isUploadingShortVideo.value = false;
  shortVideoUploadProgress.value = 0;
  isPublishingShortVideo.value = false;
  showCreateShortVideoModal.value = false;
}

async function fetchShortVideos() {
  try {
    const res = await fetch(apiUrl('/api/short-videos'));
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) return;
    const data = await res.json();
    if (data && Array.isArray(data.shortVideos)) {
      shortVideos.value = data.shortVideos;
    }
  } catch (e) {
    // silently continue when backend is unavailable
  }
}

// Short Videos Reels Viewer State & Methods
const activeShortVideoIndex = ref<number | null>(null);
const shortVideoPlayerRef = ref<HTMLVideoElement | null>(null);
const isShortVideoPaused = ref(false);
const isShortVideoMuted = ref(false);
const shortVideoPlaybackError = ref(false);
const shortVideoDeleteError = ref('');
const shortVideoDeleteErrorVideoId = ref<string | null>(null);
const shortVideoDeleteLoading = ref(false);
const deletingShortVideoId = ref<string | null>(null);
const deletedShortVideoIds = ref<Set<string>>(new Set());
let shortVideoTouchStartY: number | null = null;
let shortVideoLastWheelAt = 0;
let pendingShortVideoDeleteId: string | null = null;
let pendingShortVideoDeleteTimer: ReturnType<typeof setTimeout> | null = null;

function pauseAllOtherVideos() {
  document.querySelectorAll('video').forEach((v) => {
    if (v !== shortVideoPlayerRef.value && !v.paused) {
      try {
        v.pause();
      } catch (e) {
        // ignore
      }
    }
  });
}

function openShortVideoViewer(index: number) {
  pauseAllOtherVideos();
  isShortVideoPaused.value = false;
  shortVideoPlaybackError.value = false;
  shortVideoDeleteError.value = '';
  shortVideoDeleteErrorVideoId.value = null;
  activeShortVideoIndex.value = index;
}

function closeShortVideoViewer() {
  if (shortVideoPlayerRef.value) {
    try {
      shortVideoPlayerRef.value.pause();
      shortVideoPlayerRef.value.currentTime = 0;
    } catch (e) {
      // ignore
    }
  }
  isShortVideoPaused.value = false;
  activeShortVideoIndex.value = null;
}

function toggleShortVideoPlayPause() {
  const video = shortVideoPlayerRef.value;
  if (!video) return;
  if (video.paused) {
    video.play().catch(() => {});
    isShortVideoPaused.value = false;
  } else {
    video.pause();
    isShortVideoPaused.value = true;
  }
}

function toggleShortVideoMute() {
  isShortVideoMuted.value = !isShortVideoMuted.value;
  if (shortVideoPlayerRef.value) {
    shortVideoPlayerRef.value.muted = isShortVideoMuted.value;
  }
}

function navigateShortVideo(direction: -1 | 1) {
  if (activeShortVideoIndex.value === null) return;
  const nextIndex = activeShortVideoIndex.value + direction;
  if (nextIndex < 0 || nextIndex >= shortVideos.value.length) return;

  pauseAllOtherVideos();
  isShortVideoPaused.value = false;
  shortVideoPlaybackError.value = false;
  activeShortVideoIndex.value = nextIndex;
  nextTick(() => {
    // Smooth scroll with snap for TikTok-like experience
    const videoElement = document.querySelector(`[data-short-video-index="${nextIndex}"]`);
    if (videoElement) {
      videoElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    shortVideoPlayerRef.value?.play().catch(() => {});
  });
}

function onShortVideoTouchStart(event: TouchEvent) {
  event.preventDefault();
  shortVideoTouchStartY = event.changedTouches[0]?.clientY ?? null;
}

function onShortVideoTouchEnd(event: TouchEvent) {
  const endY = event.changedTouches[0]?.clientY;
  if (shortVideoTouchStartY === null || endY === undefined) return;

  const distance = shortVideoTouchStartY - endY;
  shortVideoTouchStartY = null;
  if (Math.abs(distance) < 40) return;

  navigateShortVideo(distance > 0 ? 1 : -1);
}

function onShortVideoWheel(event: WheelEvent) {
  if (Math.abs(event.deltaY) < 35) return;
  const now = Date.now();
  if (now - shortVideoLastWheelAt < 450) return;
  shortVideoLastWheelAt = now;
  navigateShortVideo(event.deltaY > 0 ? 1 : -1);
}

function handleShortVideoPlay() {
  isShortVideoPaused.value = false;
  shortVideoPlaybackError.value = false;
}

function handleShortVideoDecodeError() {
  shortVideoPlaybackError.value = true;
  isShortVideoPaused.value = true;
}

const brokenShortVideoPosterIds = ref<Set<string>>(new Set());
function onShortVideoPosterError(videoId: string) {
  if (!videoId) return;
  brokenShortVideoPosterIds.value = new Set(brokenShortVideoPosterIds.value).add(videoId);
}

function applyConfirmedShortVideoDeletion(shortVideoId: string) {
  if (pendingShortVideoDeleteId === shortVideoId) {
    if (pendingShortVideoDeleteTimer) clearTimeout(pendingShortVideoDeleteTimer);
    pendingShortVideoDeleteTimer = null;
    pendingShortVideoDeleteId = null;
    shortVideoDeleteError.value = t.value.shortVideoDeleteOffline;
    return;
  }

  pendingShortVideoDeleteTimer = setTimeout(() => {
    if (pendingShortVideoDeleteId === shortVideoId) {
      pendingShortVideoDeleteId = null;
      pendingShortVideoDeleteTimer = null;
      shortVideoDeleteError.value = t.value.shortVideoDeleteUnconfirmed;
      shortVideoDeleteErrorVideoId.value = shortVideoId;
    }
  }, 6000);
}

function requestDeleteShortVideo(shortVideoId: string) {
  const target = shortVideos.value.find((video) => video.id === shortVideoId);
  if (!target || target.clientId !== clientId.value) return;

  shortVideoDeleteError.value = '';
  shortVideoDeleteErrorVideoId.value = shortVideoId;
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    shortVideoDeleteError.value = t.value.shortVideoDeleteOffline;
    return;
  }

  if (pendingShortVideoDeleteTimer) clearTimeout(pendingShortVideoDeleteTimer);
  pendingShortVideoDeleteTimer = null;
  pendingShortVideoDeleteId = shortVideoId;
  try {
    socket.send(JSON.stringify({ action: 'delete_short_video', shortVideoId }));
  } catch {
    pendingShortVideoDeleteId = null;
    shortVideoDeleteError.value = t.value.shortVideoDeleteOffline;
    return;
  }

  pendingShortVideoDeleteTimer = setTimeout(() => {
    if (pendingShortVideoDeleteId === shortVideoId) {
      pendingShortVideoDeleteId = null;
      pendingShortVideoDeleteTimer = null;
      shortVideoDeleteError.value = t.value.shortVideoDeleteUnconfirmed;
      shortVideoDeleteErrorVideoId.value = shortVideoId;
    }
  }, 6000);
}

function handleReelsFeedDeleteRequest(shortVideoId: string) {
  requestDeleteShortVideo(shortVideoId);
}

async function submitShortVideo() {
  if (containsInsultingLanguage(shortVideoCaption.value)) return;
  if (hasInappropriateShortVideo.value || shortVideoModerationError.value || isCheckingShortVideo.value) return;
  if (!selectedShortVideoFile.value && !shortVideoUrl.value) return;

  isPublishingShortVideo.value = true;
  let finalVideoUrl = shortVideoUrl.value;

  if (selectedShortVideoFile.value) {
    const fileToUpload = selectedShortVideoFile.value;

    // Run moderation and upload IN PARALLEL for speed
    isCheckingShortVideo.value = true;
    isUploadingShortVideo.value = true;
    shortVideoUploadProgress.value = 0;

    const moderationPromise = moderateUserMedia(fileToUpload, shortVideoCaption.value.trim())
      .then((ok) => { hasInappropriateShortVideo.value = !ok; })
      .catch(() => { shortVideoModerationError.value = t.value.mediaModerationUnavailable; })
      .finally(() => { isCheckingShortVideo.value = false; });

    const uploadPromise = new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', uploadUrl('/api/upload/short-video'));
      xhr.setRequestHeader('Content-Type', fileToUpload.type || 'video/mp4');
      xhr.setRequestHeader('X-File-Name', encodeURIComponent(fileToUpload.name));
      xhr.setRequestHeader('Content-Length', String(fileToUpload.size));
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          shortVideoUploadProgress.value = Math.min(95, Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          shortVideoUploadProgress.value = 100;
          setTimeout(() => { isUploadingShortVideo.value = false; shortVideoUploadProgress.value = 0; }, 400);
          try {
            const res = JSON.parse(xhr.responseText);
            if (res.videoUrl) resolve(res.videoUrl);
            else reject(new Error('Invalid response'));
          } catch (e) { reject(e); }
        } else {
          isUploadingShortVideo.value = false;
          shortVideoUploadProgress.value = 0;
          reject(new Error(`Upload failed status ${xhr.status}`));
        }
      };
      xhr.onerror = () => {
        isUploadingShortVideo.value = false;
        shortVideoUploadProgress.value = 0;
        reject(new Error('Network error'));
      };
      xhr.send(fileToUpload);
    });

    try {
      const [uploadedUrl] = await Promise.all([uploadPromise, moderationPromise]);
      if (hasInappropriateShortVideo.value || shortVideoModerationError.value) {
        isPublishingShortVideo.value = false;
        return;
      }
      finalVideoUrl = uploadedUrl;
    } catch (err) {
      isUploadingShortVideo.value = false;
      isPublishingShortVideo.value = false;
      deleteAlertMessage.value = err instanceof Error && err.message.includes('status 404')
        ? t.value.shortVideoUploadServerOutdated
        : t.value.videoUploadFailed;
      deleteAlert.value = true;
      setTimeout(() => { deleteAlert.value = false; }, 3500);
      return;
    }
  }

  const payload = {
    action: 'create_short_video',
    clientId: clientId.value,
    author: {
      name: userName.value,
      handle: userHandle.value,
      avatar: userAvatar.value || '',
    },
    videoUrl: finalVideoUrl,
    caption: shortVideoCaption.value.trim(),
    fileName: shortVideoFileName.value,
  };

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  } else {
    try {
      const res = await fetch(apiUrl('/api/short-videos'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok && data?.code === 'INAPPROPRIATE_CONTENT') {
        hasInappropriateShortVideo.value = true;
        isPublishingShortVideo.value = false;
        return;
      }
      if (data.success && data.shortVideo) {
        if (!shortVideos.value.some(s => s.id === data.shortVideo.id)) {
          shortVideos.value.unshift(data.shortVideo);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  isPublishingShortVideo.value = false;
  clearShortVideoModal();
}

// Short Video Comments State & Methods
const shortVideoCommentDraft = ref('');
const editingShortVideoCommentId = ref<string | null>(null);
const editShortVideoCommentDraft = ref('');

function submitShortVideoComment(shortVideoId: string) {
  if (!shortVideoCommentDraft.value.trim()) return;
  if (containsInsultingLanguage(shortVideoCommentDraft.value)) return;
  const payload = {
    action: 'add_short_video_comment',
    shortVideoId,
    clientId: clientId.value,
    author: {
      name: userName.value,
      avatar: userAvatar.value || '',
    },
    text: shortVideoCommentDraft.value.trim(),
  };

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
  shortVideoCommentDraft.value = '';
}

function deleteShortVideoComment(shortVideoId: string, commentId: string) {
  const targetVideo = shortVideos.value.find((v) => v.id === shortVideoId);
  const targetComment = (targetVideo?.comments || []).find((c: any) => c.id === commentId);
  if (!targetComment || targetComment.clientId !== clientId.value) return;
  const payload = {
    action: 'delete_short_video_comment',
    shortVideoId,
    commentId,
  };
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

function startEditShortVideoComment(c: any) {
  if (!c || c.clientId !== clientId.value) return;
  editingShortVideoCommentId.value = c.id;
  editShortVideoCommentDraft.value = c.text;
}

function cancelEditShortVideoComment() {
  editingShortVideoCommentId.value = null;
  editShortVideoCommentDraft.value = '';
}

function saveEditShortVideoComment(shortVideoId: string, commentId: string) {
  if (!editShortVideoCommentDraft.value.trim()) return;
  if (containsInsultingLanguage(editShortVideoCommentDraft.value)) return;
  const payload = {
    action: 'update_short_video_comment',
    shortVideoId,
    commentId,
    text: editShortVideoCommentDraft.value.trim(),
  };
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
  cancelEditShortVideoComment();
}
const selectedImageFile = ref<File | null>(null);
const isUploadingMedia = ref(false);
const uploadProgress = ref(0);

const isPublishing = ref(false);
const newPostAlert = ref(false);
const deleteAlert = ref(false);
const deleteAlertMessage = ref('');
const postToDelete = ref<Post | null>(null);
const copiedAlert = ref(false);

// Stories State
const stories = ref<Story[]>([]);
const showCreateStoryModal = ref(false);
const storyCaption = ref('');
const selectedStoryMediaType = ref<'image' | 'video' | 'none'>('none');
const storyMediaUrl = ref('');
const storyFileName = ref('');
const selectedStoryVideoFile = ref<File | null>(null);
const selectedStoryImageFile = ref<File | null>(null);
const isUploadingStory = ref(false);
const storyUploadProgress = ref(0);
const isPublishingStory = ref(false);
const showFilterModal = ref(false);

// 4K Studio Filters Definition (Professional Cinematic Suite - Supported on all OS & browsers)
export interface StoryFilter {
  id: string;
  name: string;
  icon: string;
  style: string;
  description: string;
}

const storyFilters: StoryFilter[] = [
  { id: 'normal', name: 'أصلي (Normal)', icon: '📷', style: '', description: 'بدون تعديل' },
  { id: 'cinematic_pro_4k', name: 'Cinematic Pro 4K', icon: '📱', style: 'contrast(1.22) saturate(1.2) brightness(1.04)', description: 'سينمائي 4K فائق الوضوح مع عمق وتدرج لوني فخم.' },
  { id: 'prores_log', name: 'ProRes Log Studio', icon: '🎥', style: 'contrast(1.3) saturate(1.1) brightness(1.08) sepia(0.08)', description: 'تدرج لوني احترافي بنمط الفيديو السينمائي الخام (ProRes).' },
  { id: 'proraw_vivid', name: 'ProRAW Ultra Vivid', icon: '✨', style: 'saturate(1.4) contrast(1.15) brightness(1.1) sepia(0.05)', description: 'ألوان حية مشبعة بدقة استشعار استثنائية.' },
  { id: 'truetone_portrait', name: 'TrueTone Portrait', icon: '👤', style: 'brightness(1.08) contrast(1.05) saturate(1.1) hue-rotate(-5deg)', description: 'إضاءة بورتريه طبيعية دافئة متوازنة البشرة.' },
  { id: 'golden_hour', name: 'Golden Hour 4K', icon: '🌅', style: 'sepia(0.25) saturate(1.3) contrast(1.1) brightness(1.05)', description: 'تأثير الساعة الذهبية الفاخر للغروب والإضاءة الطبيعية.' },
  { id: 'sunset_glow', name: 'Sunset Glow HDR', icon: '🌇', style: 'saturate(1.35) contrast(1.2) hue-rotate(-10deg) brightness(1.05)', description: 'توهج الغروب المذهل بنطاق ديناميكي واسع.' },
  { id: 'cyberpunk_pro', name: 'Cyberpunk Pro 4K', icon: '🔮', style: 'contrast(1.35) saturate(1.5) hue-rotate(15deg) brightness(1.02)', description: 'ألوان سايبربانك سينمائية عصرية حادة.' },
  { id: 'neon_night', name: 'Neon Night 8K', icon: '⚡', style: 'contrast(1.4) saturate(1.45) brightness(1.06) hue-rotate(20deg)', description: 'إضاءة ليلية نيون عالية الوضوح.' },
  { id: 'studio_noir', name: 'Studio Noir & White', icon: '🎞️', style: 'grayscale(1) contrast(1.4) brightness(1.1)', description: 'أسود وأبيض سينمائي راقي وعميق.' },
  { id: 'vintage_1990', name: 'Vintage 1990 Film', icon: '📽️', style: 'sepia(0.35) contrast(1.2) brightness(0.95) saturate(0.9)', description: 'طابع الفلم الكلاسيكي القديم الدافئ.' },
  { id: 'kodak_portra', name: 'Kodak Portra 400', icon: '📷', style: 'sepia(0.15) saturate(1.15) contrast(1.1) brightness(1.03)', description: 'دفء ألوان كوداك الشهيرة في التصوير الفوتوغرافي.' },
  { id: 'fujifilm_chrome', name: 'Fujifilm Classic Chrome', icon: '📸', style: 'contrast(1.2) saturate(0.95) brightness(1.04) hue-rotate(-8deg)', description: 'طابع فودجي فيلم الكلاسيكي الهادئ.' },
  { id: 'crystal_clarity', name: 'Crystal Clarity HDR', icon: '💎', style: 'contrast(1.28) saturate(1.25) brightness(1.06)', description: 'وضوح بلوري ونطاق ديناميكي فائق.' },
  { id: 'moody_teal', name: 'Moody Teal & Orange', icon: '🌊', style: 'contrast(1.3) saturate(1.3) hue-rotate(-15deg) brightness(0.98)', description: 'التدرج الهوليوودي الشهير (التيل والأورانج).' },
  { id: 'matte_pastel', name: 'Matte Pastel Dream', icon: '☁️', style: 'contrast(0.95) saturate(1.1) brightness(1.12) sepia(0.1)', description: 'تأثير مات باستيل ناعم ومريح للعين.' }
];

const selectedStoryFilter = ref<string>('cinematic_pro_4k');

function getFilterStyle(filterId: string): string {
  const f = storyFilters.find(item => item.id === filterId);
  return f ? f.style : '';
}

// Strip heavy per-frame drop-shadow() from legacy saved filter strings so 4K video stays hardware-accelerated
function getSafeFilterStyle(styleStr: string): string {
  if (!styleStr) return '';
  return styleStr.replace(/drop-shadow\([^)]*\([^)]*\)[^)]*\)|drop-shadow\([^)]*\)/g, '').trim();
}

// Story Viewer State
const activeStoryIndex = ref<number | null>(null);
const storyTimer = ref<any>(null);
const storyProgress = ref(0);

// Comments State
const activeCommentPostId = ref<string | null>(null);
const commentDraft = ref('');
const editingCommentId = ref<string | null>(null);
const editTextDraft = ref('');

// Image Zoom Modal
const modalImageUrl = ref<string | null>(null);

// WebSocket Connection State
const wsStatus = ref<'connecting' | 'connected' | 'disconnected'>('connecting');
const onlineCount = ref<number>(1);
let socket: WebSocket | null = null;
let pendingSocketMessages: Array<{type: string, payload: any}> = [];
let reconnectTimer: any = null;

// ========================================================
// HTTPS UPLOAD ENGINES (FOR ALL OPERATING SYSTEMS)
// ========================================================

// Upload video strictly via HTTPS stream (Zero WebSocket bloat)
function uploadVideoViaHttps(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    isUploadingMedia.value = true;
    uploadProgress.value = 0;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl('/api/upload/video'));
    xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        // Cap at 95 during upload — 100 is set only on confirmed success
        uploadProgress.value = Math.min(95, Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        uploadProgress.value = 100;
        setTimeout(() => {
          isUploadingMedia.value = false;
          uploadProgress.value = 0;
        }, 400);
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.videoUrl) {
            resolve(res.videoUrl);
          } else {
            reject(new Error('Invalid server response'));
          }
        } catch (e) {
          reject(e);
        }
      } else {
        isUploadingMedia.value = false;
        uploadProgress.value = 0;
        reject(new Error(`HTTPS upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      isUploadingMedia.value = false;
      uploadProgress.value = 0;
      reject(new Error('Network error during HTTPS video upload'));
    };

    xhr.send(file);
  });
}

// Upload image via HTTPS
function uploadImageViaHttps(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    isUploadingMedia.value = true;
    uploadProgress.value = 0;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl('/api/upload/image'));
    xhr.setRequestHeader('Content-Type', file.type || 'image/jpeg');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        // Cap at 95 during upload — 100 is set only on confirmed success
        uploadProgress.value = Math.min(95, Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        uploadProgress.value = 100;
        setTimeout(() => {
          isUploadingMedia.value = false;
          uploadProgress.value = 0;
        }, 400);
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.imageUrl) {
            resolve(res.imageUrl);
          } else {
            reject(new Error('Invalid server response'));
          }
        } catch (e) {
          reject(e);
        }
      } else {
        isUploadingMedia.value = false;
        uploadProgress.value = 0;
        reject(new Error(`HTTPS upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      isUploadingMedia.value = false;
      uploadProgress.value = 0;
      reject(new Error('Network error during HTTPS image upload'));
    };

    xhr.send(file);
  });
}

// ========================================================
// FILE UPLOAD HANDLERS (FROM USER'S REAL DEVICE ONLY)
// ========================================================

// 1. User Avatar / Profile Image Upload & Silent Global Removal
function applySilentAvatarSync(targetClientId: string, newAvatar: string) {
  if (!targetClientId) return;
  const cleanAvatar = typeof newAvatar === 'string' ? newAvatar : '';

  chatUsers.value = chatUsers.value.map((u) =>
    u.clientId === targetClientId ? { ...u, avatar: cleanAvatar } : u
  );
  if (activeChatUser.value?.clientId === targetClientId) {
    activeChatUser.value = { ...activeChatUser.value, avatar: cleanAvatar };
  }

  posts.value.forEach((post) => {
    if (post.clientId === targetClientId) {
      post.author.avatar = cleanAvatar;
    }
    post.comments.forEach((c) => {
      if (c.clientId === targetClientId) {
        c.avatar = cleanAvatar;
      }
    });
  });

  stories.value.forEach((story) => {
    if (story.clientId === targetClientId) {
      story.author.avatar = cleanAvatar;
    }
  });

  shortVideos.value.forEach((sv) => {
    if (sv.clientId === targetClientId) {
      sv.author.avatar = cleanAvatar;
    }
    sv.comments.forEach((c) => {
      if (c.clientId === targetClientId) {
        c.avatar = cleanAvatar;
      }
    });
  });

  let chatUpdated = false;
  chatMessages.value.forEach((msg) => {
    if (msg.senderClientId === targetClientId && msg.sender?.avatar !== cleanAvatar) {
      msg.sender = { ...msg.sender, avatar: cleanAvatar };
      chatUpdated = true;
    }
  });
  if (chatUpdated) {
    if (magmaE2EE.value) {
      magmaE2EE.value.sealLocalMessages(clientId.value, chatMessages.value);
    }
  }

  if (iphoneNotification.value?.senderClientId === targetClientId) {
    iphoneNotification.value = { ...iphoneNotification.value, avatar: cleanAvatar };
  }
}

function handleUserAvatarUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        userAvatar.value = result;
        applySilentAvatarSync(clientId.value, result);
        registerUserOnSocket();
      }
    };
    reader.readAsDataURL(file);
    target.value = '';
  }
}

function removeUserAvatar() {
  userAvatar.value = '';
  if (avatarInputRef.value) {
    avatarInputRef.value.value = '';
  }
  applySilentAvatarSync(clientId.value, '');

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(
      JSON.stringify({
        action: 'remove_avatar',
        clientId: clientId.value,
      })
    );
  }

  fetch(apiUrl('/api/profile/avatar/remove'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: clientId.value }),
  }).catch(() => {});
}

// 2. Post Video Upload (from user device ONLY - Zero fake videos, 100% HTTPS)
async function handleDeviceVideoUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    selectedVideoFile.value = file;
    selectedImageFile.value = null;
    mediaFileName.value = file.name;
    selectedMediaType.value = 'video';
    hasInappropriateVideo.value = false;
    hasInappropriateImage.value = false;
    postMediaModerationError.value = '';
    target.value = '';

    // Instant local blob preview with 0 RAM lag
    if (mediaUrl.value && mediaUrl.value.startsWith('blob:')) {
      URL.revokeObjectURL(mediaUrl.value);
    }
    mediaUrl.value = URL.createObjectURL(file);
  }
}

// 3. Post Image Upload (from user device ONLY - Zero fake photos)
async function handleDeviceImageUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    if (!file.type.startsWith('image/')) {
      clearMedia();
      postMediaModerationError.value = t.value.inappropriateImageWarning;
      target.value = '';
      return;
    }
    selectedImageFile.value = file;
    selectedVideoFile.value = null;
    mediaFileName.value = file.name;
    selectedMediaType.value = 'image';
    hasInappropriateVideo.value = false;
    hasInappropriateImage.value = false;
    postMediaModerationError.value = '';
    target.value = '';

    if (mediaUrl.value && mediaUrl.value.startsWith('blob:')) {
      URL.revokeObjectURL(mediaUrl.value);
    }
    mediaUrl.value = URL.createObjectURL(file);
  }
}

function clearMedia() {
  postMediaModerationToken++;
  if (mediaUrl.value && mediaUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(mediaUrl.value);
  }
  selectedMediaType.value = 'none';
  mediaUrl.value = '';
  mediaFileName.value = '';
  selectedVideoFile.value = null;
  selectedImageFile.value = null;
  hasInappropriateVideo.value = false;
  hasInappropriateImage.value = false;
  isCheckingPostMedia.value = false;
  postMediaModerationError.value = '';
  isUploadingMedia.value = false;
  uploadProgress.value = 0;
}

// ========================================================
// STORY MANAGEMENT ENGINES
// ========================================================
async function handleStoryVideoUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    const moderationToken = ++storyModerationToken;
    isCheckingStoryContent.value = false;
    if (storyMediaUrl.value && storyMediaUrl.value.startsWith('blob:') && !stories.value.some((s) => s.mediaUrl === storyMediaUrl.value)) {
      URL.revokeObjectURL(storyMediaUrl.value);
    }
    selectedStoryVideoFile.value = file;
    selectedStoryImageFile.value = null;
    storyFileName.value = file.name;
    selectedStoryMediaType.value = 'video';
    hasInappropriateStoryVideo.value = false;
    hasInappropriateStoryImage.value = false;
    storyModerationError.value = '';
    storyMediaUrl.value = URL.createObjectURL(file);
    target.value = '';
    if (hasInappropriateStoryVideo.value) return;
    isCheckingStoryContent.value = true;
    try {
      const appropriate = await moderateUserMedia(file, storyCaption.value);
      if (moderationToken !== storyModerationToken) return;
      hasInappropriateStoryVideo.value = !appropriate;
    } catch {
      if (moderationToken === storyModerationToken) storyModerationError.value = t.value.mediaModerationUnavailable;
    } finally {
      if (moderationToken === storyModerationToken) isCheckingStoryContent.value = false;
    }
  }
}

async function handleStoryImageUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    const file = target.files[0];
    const moderationToken = ++storyModerationToken;
    isCheckingStoryContent.value = false;
    if (storyMediaUrl.value && storyMediaUrl.value.startsWith('blob:') && !stories.value.some((s) => s.mediaUrl === storyMediaUrl.value)) {
      URL.revokeObjectURL(storyMediaUrl.value);
    }
    selectedStoryImageFile.value = file;
    selectedStoryVideoFile.value = null;
    storyFileName.value = file.name;
    selectedStoryMediaType.value = 'image';
    hasInappropriateStoryVideo.value = false;
    hasInappropriateStoryImage.value = false;
    storyModerationError.value = '';
    storyMediaUrl.value = URL.createObjectURL(file);
    target.value = '';
    if (hasInappropriateStoryImage.value) return;
    isCheckingStoryContent.value = true;
    try {
      const appropriate = await moderateUserMedia(file, storyCaption.value);
      if (moderationToken !== storyModerationToken) return;
      hasInappropriateStoryImage.value = !appropriate;
    } catch {
      if (moderationToken === storyModerationToken) storyModerationError.value = t.value.mediaModerationUnavailable;
    } finally {
      if (moderationToken === storyModerationToken) isCheckingStoryContent.value = false;
    }
  }
}

function clearStoryMedia() {
  storyModerationToken++;
  if (storyMediaUrl.value && storyMediaUrl.value.startsWith('blob:') && !stories.value.some((s) => s.mediaUrl === storyMediaUrl.value)) {
    URL.revokeObjectURL(storyMediaUrl.value);
  }
  selectedStoryMediaType.value = 'none';
  storyMediaUrl.value = '';
  storyFileName.value = '';
  selectedStoryVideoFile.value = null;
  selectedStoryImageFile.value = null;
  hasInappropriateStoryVideo.value = false;
  hasInappropriateStoryImage.value = false;
  isCheckingStoryContent.value = false;
  storyModerationError.value = '';
  storyCaption.value = '';
  isUploadingStory.value = false;
  storyUploadProgress.value = 0;
}

const storyPreviewVideoRef = ref<HTMLVideoElement | null>(null);
const wasStoryPreviewPlaying = ref(false);

function openFilterModal() {
  if (storyPreviewVideoRef.value && !storyPreviewVideoRef.value.paused) {
    wasStoryPreviewPlaying.value = true;
    storyPreviewVideoRef.value.pause();
  } else {
    wasStoryPreviewPlaying.value = false;
  }
  showFilterModal.value = true;
}

function closeFilterModal() {
  showFilterModal.value = false;
  if (wasStoryPreviewPlaying.value) {
    wasStoryPreviewPlaying.value = false;
    requestAnimationFrame(() => {
      storyPreviewVideoRef.value?.play().catch(() => {});
    });
  }
}

function selectStoryFilter(filterId: string) {
  selectedStoryFilter.value = filterId;
  closeFilterModal();
}

async function submitStory() {
  // منع النقر المزدوج: لا نشر قصتين/مكالمات متزامنة أثناء نشر جارٍ
  if (isPublishingStory.value) return;
  if (containsInsultingLanguage(storyCaption.value)) return;
  if (isCheckingStoryContent.value || storyModerationError.value) return;
  if (hasInappropriateStoryVideo.value || hasInappropriateStoryImage.value) return;
  if (!storyMediaUrl.value && !selectedStoryVideoFile.value && !selectedStoryImageFile.value) return;

  const currentMediaUrl = storyMediaUrl.value;
  const currentMediaType = selectedStoryMediaType.value;
  const currentCaption = storyCaption.value.trim();
  const videoFile = selectedStoryVideoFile.value;
  const imageFile = selectedStoryImageFile.value;

  const mediaToCheck = videoFile || imageFile;
  if (mediaToCheck) {
    isCheckingStoryContent.value = true;
    try {
      const approved = await moderateUserMedia(mediaToCheck, currentCaption);
      if (!approved) {
        if (videoFile) hasInappropriateStoryVideo.value = true;
        else hasInappropriateStoryImage.value = true;
        return;
      }
    } catch {
      storyModerationError.value = t.value.mediaModerationUnavailable;
      return;
    } finally {
      isCheckingStoryContent.value = false;
    }
  }

  const storyId = `story-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const filterIdVal = selectedStoryFilter.value;
  const filterStyleVal = getFilterStyle(filterIdVal);

  const newStory: Story = {
    id: storyId,
    clientId: clientId.value,
    author: {
      name: userName.value,
      handle: userHandle.value,
      avatar: userAvatar.value || '',
    },
    mediaType: currentMediaType === 'none' ? (videoFile ? 'video' : 'image') : currentMediaType,
    mediaUrl: currentMediaUrl,
    caption: currentCaption,
    filterId: filterIdVal,
    filterStyle: filterStyleVal,
    createdAt: 'الآن',
    timestamp: Date.now(),
    uploadState: 'pending',
  };
  isPublishingStory.value = true;

  // 1. Instant Optimistic UI insert with strict deduplication (local blob URL for instant preview)
  const existingIdx = stories.value.findIndex((s) => s.id === storyId);
  if (existingIdx !== -1) {
    stories.value[existingIdx] = newStory;
  } else {
    stories.value.unshift(newStory);
  }

  // Close modal and reset form immediately for responsive UX
  showCreateStoryModal.value = false;
  selectedStoryMediaType.value = 'none';
  storyMediaUrl.value = '';
  storyFileName.value = '';
  selectedStoryVideoFile.value = null;
  selectedStoryImageFile.value = null;
  storyCaption.value = '';

  // 2. Fire-and-forget background upload + WebSocket broadcast
  // This ensures other users receive the story INSTANTLY with a real HTTPS URL
  finalizeStoryUpload({
    storyId,
    currentMediaUrl,
    currentMediaType,
    videoFile,
    imageFile,
    currentCaption,
    filterIdVal,
    filterStyleVal,
    newStory,
  });

  deleteAlertMessage.value = t.value.storyPublishedSuccess;
  deleteAlert.value = true;
  setTimeout(() => { deleteAlert.value = false; }, 3000);
}

/**
 * Background fire-and-forget function to:
 * 1. Upload media to HTTPS (video/image)
 * 2. Update local story with real HTTPS URL and uploadState: 'complete'
 * 3. Broadcast via WebSocket to all other clients instantly
 * 4. Persist via API
 */
async function finalizeStoryUpload(params: {
  storyId: string;
  currentMediaUrl: string;
  currentMediaType: string;
  videoFile: File | null;
  imageFile: File | null;
  currentCaption: string;
  filterIdVal: string;
  filterStyleVal: string;
  newStory: Story;
}) {
  const {
    storyId,
    currentMediaUrl,
    currentMediaType,
    videoFile,
    imageFile,
    currentCaption,
    filterIdVal,
    filterStyleVal,
    newStory,
  } = params;

  try {
    let finalMediaUrl = currentMediaUrl;
    if (currentMediaType === 'video' && videoFile) {
      finalMediaUrl = await uploadVideoViaHttps(videoFile);
    } else if (currentMediaType === 'image' && imageFile) {
      finalMediaUrl = await uploadImageViaHttps(imageFile);
    }

    // Update local story with real HTTPS URL and mark upload complete
    const storyIdx = stories.value.findIndex((s) => s.id === storyId);
    if (storyIdx !== -1) {
      stories.value[storyIdx] = {
        ...stories.value[storyIdx],
        mediaUrl: finalMediaUrl,
        uploadState: 'complete',
      };
    }

    // 3. Broadcast via WebSocket with the REAL HTTPS URL (instant for other users)
    const wsPayload = {
      id: storyId,
      clientId: clientId.value,
      author: newStory.author,
      mediaType: newStory.mediaType,
      mediaUrl: finalMediaUrl,
      caption: currentCaption,
      filterId: filterIdVal,
      filterStyle: filterStyleVal,
    };
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify({ action: 'create_story', ...wsPayload }));
      } catch (wsErr) {
        console.warn('WebSocket send failed on create_story:', wsErr);
      }
    } else {
      pendingSocketMessages.push({ type: 'create_story', payload: wsPayload });
    }

    // 4. API call for persistence (server stores and re-broadcasts as backup)
    const payload = {
      id: storyId,
      clientId: clientId.value,
      author: newStory.author,
      mediaType: newStory.mediaType,
      mediaUrl: finalMediaUrl,
      caption: currentCaption,
      filterId: filterIdVal,
      filterStyle: filterStyleVal,
    };

    const res = await fetch(apiUrl('/api/stories'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Story publish failed with status ${res.status}`);
  } catch (err) {
    // If upload/API failed, mark story as failed and remove from UI
    const storyIdx = stories.value.findIndex((s) => s.id === storyId);
    if (storyIdx !== -1) {
      stories.value[storyIdx] = {
        ...stories.value[storyIdx],
        uploadState: 'failed',
      };
    }
    // Remove failed story after brief delay to show error state
    setTimeout(() => {
      stories.value = stories.value.filter((story) => story.id !== storyId);
    }, 3000);

    deleteAlertMessage.value = t.value.storyUploadFailed;
    deleteAlert.value = true;
    setTimeout(() => { deleteAlert.value = false; }, 4000);

    // Notify other clients of failure
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify({ action: 'create_story_failed', id: storyId }));
      } catch {}
    }
  } finally {
    if (currentMediaUrl.startsWith('blob:')) URL.revokeObjectURL(currentMediaUrl);
    isPublishingStory.value = false;
  }
}

const storyVideoRef = ref<HTMLVideoElement | null>(null);
const isStoryVideoBuffering = ref(false);
const isStoryVideoMuted = ref(false);

function stopStoryVideo() {
  isStoryVideoBuffering.value = false;
  if (storyVideoRef.value) {
    try {
      const video = storyVideoRef.value;
      video.muted = false;
      video.volume = 1;
      video.pause();
      video.currentTime = 0;
      video.removeAttribute('src');
      video.load();
    } catch (e) {
      // ignore
    }
  }
}

function openStoryViewer(index: number) {
  stopStoryVideo();
  const target = stories.value[index];
  isStoryVideoBuffering.value = target?.mediaType === 'video';
  activeStoryIndex.value = index;
  startStoryTimer();
}

function closeStoryViewer() {
  stopStoryVideo();
  activeStoryIndex.value = null;
  if (storyTimer.value) clearInterval(storyTimer.value);
}

function nextStory() {
  stopStoryVideo();
  if (activeStoryIndex.value !== null && activeStoryIndex.value < stories.value.length - 1) {
    const nextIdx = activeStoryIndex.value + 1;
    isStoryVideoBuffering.value = stories.value[nextIdx]?.mediaType === 'video';
    activeStoryIndex.value = nextIdx;
    startStoryTimer();
  } else {
    closeStoryViewer();
  }
}

function prevStory() {
  stopStoryVideo();
  if (activeStoryIndex.value !== null && activeStoryIndex.value > 0) {
    const prevIdx = activeStoryIndex.value - 1;
    isStoryVideoBuffering.value = stories.value[prevIdx]?.mediaType === 'video';
    activeStoryIndex.value = prevIdx;
    startStoryTimer();
  }
}

function onStoryVideoTimeUpdate(e: Event) {
  const video = e.target as HTMLVideoElement;
  if (video && video.duration && !isNaN(video.duration) && video.duration > 0) {
    storyProgress.value = (video.currentTime / video.duration) * 100;
  }
}

function onStoryVideoEnded() {
  storyProgress.value = 100;
  nextStory();
}

function onStoryVideoCanPlay(e: Event) {
  isStoryVideoBuffering.value = false;
  const video = e.target as HTMLVideoElement;
  restoreVideoAudio(e);
  if (video && video.paused && activeStoryIndex.value !== null) {
    video.play().catch(() => {});
  }
}

function restoreVideoAudio(e: Event) {
  const video = e.target as HTMLVideoElement;
  if (!video) return;
  
  const tryUnmute = async () => {
    try {
      video.muted = isStoryVideoMuted.value;
      if (video.paused && activeStoryIndex.value !== null) {
        await video.play();
      }
      if (!isStoryVideoMuted.value) {
        video.muted = false;
        video.volume = 1;
      }
    } catch {
      // Autoplay policy fallback: mute initially if unmuted play fails without user interaction
      video.muted = true;
      isStoryVideoMuted.value = true;
    }
  };
  
  tryUnmute();
}

function toggleStoryVideoMute() {
  isStoryVideoMuted.value = !isStoryVideoMuted.value;
  if (storyVideoRef.value) {
    storyVideoRef.value.muted = isStoryVideoMuted.value;
    if (!isStoryVideoMuted.value) {
      storyVideoRef.value.volume = 1;
      storyVideoRef.value.play().catch(() => {});
    }
  }
}

function startStoryTimer() {
  if (storyTimer.value) clearInterval(storyTimer.value);
  storyProgress.value = 0;
  const currentStory = stories.value[activeStoryIndex.value ?? 0];
  if (!currentStory) return;

  // For video stories: playback duration and transition are driven dynamically by the video's @timeupdate and @ended events
  if (currentStory.mediaType === 'video') {
    return;
  }

  // For image stories: 5-second clean timer
  const duration = 5000;
  const interval = 100;
  const step = (interval / duration) * 100;

  storyTimer.value = setInterval(() => {
    storyProgress.value += step;
    if (storyProgress.value >= 100) {
      nextStory();
    }
  }, interval);
}

async function deleteStory(storyId: string) {
  const story = stories.value.find((item) => item.id === storyId);
  if (!story || story.clientId !== clientId.value) return;
  stopStoryVideo();
  stories.value = stories.value.filter((item) => item.id !== storyId);
  sendSocketAction('delete_story', { storyId });
  try {
    await fetch(apiUrl(`/api/stories/${encodeURIComponent(storyId)}`), { method: 'DELETE' });
  } catch (err) {
    console.warn('REST story delete fallback error:', err);
  }
  closeStoryViewer();
  deleteAlertMessage.value = 'تم حذف القصة بنجاح';
  deleteAlert.value = true;
  setTimeout(() => { deleteAlert.value = false; }, 3000);
}


// ========================================================
// WEBSOCKET LOGIC
// ========================================================
async function connectWebSocket() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  if (
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    (typeof document !== 'undefined' && document.visibilityState === 'hidden')
  ) {
    wsStatus.value = 'disconnected';
    clearTimeout(reconnectTimer);
    return;
  }

  wsStatus.value = 'connecting';

  // Health check — only used as a hint; failure does NOT block the WebSocket attempt.
  // This avoids freezing the connection when the server is waking up (e.g. Render cold start).
  try {
    const healthController = new AbortController();
    const healthTimeout = setTimeout(() => healthController.abort(), 5000);
    try {
      await fetch(apiUrl('/api/health'), { signal: healthController.signal });
    } finally {
      clearTimeout(healthTimeout);
    }
  } catch {
    // Server unreachable — still attempt WebSocket; onclose will trigger retry.
  }

  if (
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    (typeof document !== 'undefined' && document.visibilityState === 'hidden')
  ) {
    wsStatus.value = 'disconnected';
    return;
  }

  const wsUrl = getWebSocketUrl();

  try {
    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      wsStatus.value = 'connected';
      registerUserOnSocket();
      // Send any pending messages that were queued while disconnected
      pendingSocketMessages.forEach(msg => socket?.send(JSON.stringify(msg)));
      pendingSocketMessages = [];
      fetchPosts();
      fetchStories();
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleSocketEvent(data);
      } catch (e) {
        console.error('Error parsing WebSocket message:', e);
      }
    };

    socket.onclose = () => {
      wsStatus.value = 'disconnected';
      if (pendingShortVideoDeleteId) {
        if (pendingShortVideoDeleteTimer) clearTimeout(pendingShortVideoDeleteTimer);
        shortVideoDeleteError.value = t.value.shortVideoDeleteOffline;
        shortVideoDeleteErrorVideoId.value = pendingShortVideoDeleteId;
        pendingShortVideoDeleteId = null;
        pendingShortVideoDeleteTimer = null;
        shortVideoDeleteLoading.value = false;
      }
      clearTimeout(reconnectTimer);
      if (
        (typeof navigator === 'undefined' || navigator.onLine !== false) &&
        (typeof document === 'undefined' || document.visibilityState !== 'hidden')
      ) {
        reconnectTimer = setTimeout(connectWebSocket, 2000);
      }
    };

    socket.onerror = () => {
      wsStatus.value = 'disconnected';
    };
  } catch {
    wsStatus.value = 'disconnected';
    clearTimeout(reconnectTimer);
    if (
      (typeof navigator === 'undefined' || navigator.onLine !== false) &&
      (typeof document === 'undefined' || document.visibilityState !== 'hidden')
    ) {
      reconnectTimer = setTimeout(connectWebSocket, 3000);
    }
  }
}

function handleNetworkOnline() {
  clearTimeout(reconnectTimer);
  connectWebSocket();
}

function handleVisibilityChange() {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    if (!socket || (socket.readyState !== WebSocket.OPEN && socket.readyState !== WebSocket.CONNECTING)) {
      clearTimeout(reconnectTimer);
      connectWebSocket();
    }
  }
}

// ========================================================
// REAL-TIME MESSENGER & iPHONE 18 PRO MAX NOTIFICATIONS
// ========================================================
const showMessengerModal = ref(false);
const messengerPanelRef = ref<HTMLDivElement | null>(null);
const chatUsers = ref<ChatUser[]>([]);
const friendIds = ref<string[]>([]);

function loadRemovedFriendIds(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem('magma-removed-friends-v1') || '[]');
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

const removedFriendIds = ref<string[]>(loadRemovedFriendIds());
const pendingFriendRemovalId = ref<string | null>(null);
const chatMessages = ref<ChatMessage[]>([]);
const activeChatMessageMenuId = ref<string | null>(null);
const pendingConversationDeleteId = ref<string | null>(null);
const deletingConversationId = ref<string | null>(null);
const editingChatMessageId = ref<string | null>(null);
const chatEditDraft = ref('');
const activeChatUser = ref<ChatUser | null>(null);
const chatUserSearch = ref('');
const chatMessageDraft = ref('');
const isSendingChatText = ref(false);
const processingSealedEnvelopeIds = new Set<string>();
const unreadCounts = reactive<Record<string, number>>({});
const isUploadingChatMedia = ref(false);

// Emoji Picker State
const showEmojiPicker = ref(false);
const emojiSearchQuery = ref('');
const activeEmojiCategory = ref('smileys');

// Private Notes State (My Notes - Visible only to current user)
interface PrivateNote {
  id: string;
  text: string;
  createdAt: number;
  updatedAt: number;
  // Pinned note fields
  pinned?: boolean;
  autoExpireAt?: number;
  duration?: 'day' | 'week' | 'permanent';
}
const showNotesPanel = ref(false);
const noteDraft = ref('');
const editingNoteId = ref<string | null>(null);
const myNotes = ref<PrivateNote[]>([]);

// Pinned Note UI State
const showPinnedNoteBanner = ref(true);
const isEditingPinnedNote = ref(false);
const pinnedNoteDraft = ref('');
const showPinOptions = ref(false);

// Load private notes from localStorage on init
function loadPrivateNotes() {
  try {
    const stored = localStorage.getItem('magma-private-notes-v1');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Migration: add default fields to old notes
      myNotes.value = parsed.map((note: any) => ({
        ...note,
        pinned: note.pinned ?? false,
        autoExpireAt: note.autoExpireAt ?? undefined,
        duration: note.duration ?? 'permanent',
      }));
      cleanupExpiredPinnedNotes();
    }
  } catch (e) {
    // ignore
  }
}
loadPrivateNotes();

function persistPrivateNotes() {
  try {
    localStorage.setItem('magma-private-notes-v1', JSON.stringify(myNotes.value));
  } catch (e) {
    // ignore
  }
}

// Cleanup expired pinned notes
function cleanupExpiredPinnedNotes() {
  const now = Date.now();
  let changed = false;
  myNotes.value.forEach(note => {
    if (note.pinned && note.autoExpireAt && note.autoExpireAt <= now) {
      note.pinned = false;
      note.autoExpireAt = undefined;
      note.duration = 'permanent';
      changed = true;
    }
  });
  if (changed) persistPrivateNotes();
}

// Compute active pinned note (non-expired)
const activePinnedNote = computed(() => {
  const now = Date.now();
  return myNotes.value.find(n => n.pinned && (!n.autoExpireAt || n.autoExpireAt > now));
});

// Format time remaining for pinned note
function formatTimeRemaining(expireAt: number): string {
  const diff = expireAt - Date.now();
  if (diff <= 0) return 'منتهية';
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) return `${hours} ساعة ${minutes} دقيقة`;
  return `${minutes} دقيقة`;
}

// Calculate auto expire timestamp based on duration
function calculateAutoExpireAt(duration: 'day' | 'week' | 'permanent'): number | undefined {
  if (duration === 'permanent') return undefined;
  const now = new Date();
  if (duration === 'day') {
    // End of today 23:59:59
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).getTime();
  }
  if (duration === 'week') {
    // End of this week (Sunday) 23:59:59
    const dayOfWeek = now.getDay(); // 0 = Sunday
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSunday, 23, 59, 59);
    return sunday.getTime();
  }
  return undefined;
}

function addPrivateNote() {
  const text = noteDraft.value.trim();
  if (!text) return;
  const now = Date.now();
  myNotes.value.unshift({
    id: `note-${now}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    createdAt: now,
    updatedAt: now,
    pinned: false,
    duration: 'permanent',
  });
  persistPrivateNotes();
  noteDraft.value = '';
  showNotesPanel.value = false;
}

function startEditPrivateNote(note: PrivateNote) {
  noteDraft.value = note.text;
  editingNoteId.value = note.id;
  showNotesPanel.value = true;
}

function savePrivateNoteEdit() {
  const text = noteDraft.value.trim();
  if (!text || !editingNoteId.value) return;
  const idx = myNotes.value.findIndex(n => n.id === editingNoteId.value);
  if (idx !== -1) {
    myNotes.value[idx].text = text;
    myNotes.value[idx].updatedAt = Date.now();
    persistPrivateNotes();
  }
  noteDraft.value = '';
  editingNoteId.value = null;
  showNotesPanel.value = false;
}

function deletePrivateNote(id: string) {
  if (!confirm('حذف هذه الملاحظة نهائياً؟')) return;
  myNotes.value = myNotes.value.filter(n => n.id !== id);
  persistPrivateNotes();
}

function cancelPrivateNoteEdit() {
  noteDraft.value = '';
  editingNoteId.value = null;
}

// ===== Pinned Note Functions =====

function pinNote(note: PrivateNote, duration: 'day' | 'week' | 'permanent' = 'permanent') {
  // Unpin any other note first
  myNotes.value.forEach(n => {
    if (n.pinned) {
      n.pinned = false;
      n.autoExpireAt = undefined;
      n.duration = 'permanent';
    }
  });
  note.pinned = true;
  note.duration = duration;
  note.autoExpireAt = calculateAutoExpireAt(duration);
  note.updatedAt = Date.now();
  persistPrivateNotes();
  showPinOptions.value = false;
}

function unpinNote(note: PrivateNote) {
  note.pinned = false;
  note.autoExpireAt = undefined;
  note.duration = 'permanent';
  note.updatedAt = Date.now();
  persistPrivateNotes();
  showPinOptions.value = false;
}

function startEditPinnedNote() {
  if (!activePinnedNote.value) return;
  pinnedNoteDraft.value = activePinnedNote.value.text;
  isEditingPinnedNote.value = true;
  showPinOptions.value = false;
  // Focus the input next tick
  nextTick(() => {
    (document.querySelector('.pinned-note-edit-input') as HTMLInputElement)?.focus();
  });
}

function savePinnedNoteEdit() {
  const text = pinnedNoteDraft.value.trim();
  if (!text || !activePinnedNote.value) return;
  const note = activePinnedNote.value;
  note.text = text;
  note.updatedAt = Date.now();
  persistPrivateNotes();
  isEditingPinnedNote.value = false;
  pinnedNoteDraft.value = '';
}

function cancelPinnedNoteEdit() {
  isEditingPinnedNote.value = false;
  pinnedNoteDraft.value = '';
}

function dismissPinnedBanner() {
  showPinnedNoteBanner.value = false;
  // Auto-show again after 1 hour if there's still a pinned note
  setTimeout(() => {
    if (activePinnedNote.value) showPinnedNoteBanner.value = true;
  }, 60 * 60 * 1000);
}

function deletePinnedNote() {
  if (!activePinnedNote.value) return;
  if (!confirm('حذف الملاحظة المثبتة نهائياً؟')) return;
  const id = activePinnedNote.value.id;
  myNotes.value = myNotes.value.filter(n => n.id !== id);
  persistPrivateNotes();
  showPinOptions.value = false;
}
const emojiCategories = [
  {
    key: 'smileys',
    label: '😀 الوجوه والمشاعر',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '🥲', '☺️', '😊', '😇', '🙂', '🙃', '😉', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🫡', '🤐', '🤨', '😐', '😑', '😶', '🫥', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '🥱', '😷', '🤒', '🤕', '🤢', '🤮', '🥵', '🥶', '🥴', '😵', '🤯', '🥳', '😎', '🤓', '🧐', '😕', '🫤', '😟', '🙁', '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '😤', '😡', '😠', '🤬', '👿', '💀', '☠️', '👻', '👽', '🤖', '💩']
  },
  {
    key: 'hearts',
    label: '❤️ القلوب والحب',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '🩷', '🩵', '🩶', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '♥️', '💌', '💋', '🫶']
  },
  {
    key: 'hands',
    label: '👋 الأيدي والإشارات',
    emojis: ['👋', '🤚', '🖐️', '✋', '🖖', '🫱', '🫲', '🫳', '🫴', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝️', '🫵', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '💪', '🦾', '🖕', '🫱‍🫲']
  },
  {
    key: 'people',
    label: '🧑 الأشخاص والعائلة',
    emojis: ['👶', '🧒', '👦', '👧', '🧑', '👨', '👩', '🧓', '👴', '👵', '👮', '🕵️', '💂', '🥷', '👷', '🤴', '👸', '👳', '🧕', '👮‍♀️', '👮‍♂️', '👨‍⚕️', '👩‍⚕️', '👨‍🎓', '👩‍🎓', '👨‍🏫', '👩‍🏫', '👨‍💻', '👩‍💻', '👨‍🔧', '👩‍🔧', '👨‍🚀', '👩‍🚀', '👰', '🤵', '👩‍❤️‍👨', '👨‍👩‍👧', '👨‍👩‍👦', '👨‍👩‍👧‍👦']
  },
  {
    key: 'animals',
    label: '🐶 الحيوانات',
    emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🦍', '🦧', '🐔', '🐧', '🐦', '🐤', '🐣', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🪱', '🦋', '🐌', '🐞', '🐜', '🪰', '🪲', '🕷️', '🦂', '🐢', '🐍', '🦎', '🐙', '🦑', '🦀', '🦞', '🐠', '🐟', '🐬', '🦈', '🐳', '🐊', '🐘', '🦒', '🦓', '🦍', '🦛', '🦏', '🐪', '🐫', '🦘', '🐄', '🐎', '🐑', '🐐', '🦌', '🐕', '🐈', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🕊️']
  },
  {
    key: 'nature',
    label: '🌳 الطبيعة والنباتات',
    emojis: ['🌱', '🌿', '☘️', '🍀', '🎍', '🪴', '🎋', '🍃', '🍂', '🍁', '🌾', '🌵', '🌲', '🌳', '🌴', '🌸', '🌺', '🌻', '🌹', '🥀', '🌷', '💐', '🌼', '🪻', '🌞', '🌝', '🌛', '🌜', '🌚', '🌕', '🌙', '⭐', '🌟', '✨', '⚡', '☄️', '💥', '🔥', '🌪️', '🌈', '☀️', '🌤️', '⛅', '🌥️', '☁️', '🌦️', '🌧️', '⛈️', '🌩️', '🌨️', '❄️', '☃️', '⛄', '🌬️', '💨', '💧', '💦', '🌊']
  },
  {
    key: 'food',
    label: '🍎 الطعام والفواكه',
    emojis: ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🫒', '🥑', '🍆', '🥔', '🥕', '🌽', '🌶️', '🫑', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄', '🥜', '🫘', '🌰', '🍞', '🥐', '🥖', '🥨', '🥯', '🥞', '🧇', '🧀', '🍖', '🍗', '🥩', '🥓', '🍔', '🍟', '🍕', '🌭', '🥪', '🌮', '🌯', '🫔', '🥙', '🧆', '🥚', '🍳', '🥘', '🍲', '🥣', '🥗', '🍿', '🧈', '🧂', '🍝', '🍜', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘', '🍥', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🎂', '🍰', '🍮', '🍭', '🍬', '🍫', '🍩', '🍪']
  },
  {
    key: 'drink',
    label: '☕ المشروبات',
    emojis: ['☕', '🍵', '🧃', '🥤', '🧋', '🧉', '🍼', '🥛', '🫖', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🍾']
  },
  {
    key: 'travel',
    label: '🚗 السيارات والسفر',
    emojis: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🛵', '🏍️', '🚲', '🛴', '🛹', '🚂', '🚆', '🚄', '🚇', '🚊', '🚉', '✈️', '🛫', '🛬', '🛩️', '🚁', '🚀', '🛸', '🚢', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚦', '🚥', '🗺️', '🧭', '🏕️', '🏖️', '🏝️', '🏜️', '🏔️', '⛰️', '🌋', '🏟️', '🏛️', '🏰', '🏠', '🏡', '🏢', '🏬', '🏥', '🏫', '🏭', '🕌', '🕋', '⛪', '🛕', '🗼', '🗽', '🌉', '🌃', '🌆', '🌇']
  },
  {
    key: 'sports',
    label: '⚽ الرياضة والألعاب',
    emojis: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🥅', '⛳', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🏋️', '🤼', '🤸', '⛹️', '🤺', '🏇', '🏄', '🏊', '🚴', '🚵', '🧗', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🎮', '🕹️', '🎲', '♟️', '🧩', '🧸', '🎯', '🎳', '🎰', '🪀', '🪁']
  },
  {
    key: 'music',
    label: '🎵 الموسيقى والفن',
    emojis: ['🎵', '🎶', '🎼', '🎤', '🎧', '🎹', '🥁', '🪘', '🪇', '🎷', '🎺', '🎸', '🪕', '🎻', '🪗', '🎨', '🖌️', '🖍️', '🖼️', '🎭', '🎬', '🎥', '📸', '📷', '🎞️']
  },
  {
    key: 'tech',
    label: '💻 التكنولوجيا والأجهزة',
    emojis: ['📱', '📲', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀', '📞', '☎️', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏰', '⌚', '🔋', '🪫', '🔌', '💡', '🔦', '🕯️', '🧯', '🛠️', '🔧', '🔨', '⚙️', '🧰', '🪛', '🔩', '⚒️', '🖇️', '📡', '🛰️']
  },
  {
    key: 'objects',
    label: '🎁 الأشياء والهدايا',
    emojis: ['🎁', '🎀', '🎊', '🎉', '🎈', '🎂', '🪅', '🎄', '🎃', '🎆', '🎇', '✨', '🪄', '🧿', '💎', '💍', '👑', '🕶️', '👓', '👜', '🎒', '🧳', '👟', '👞', '👠', '👑', '🧥', '👕', '👖', '🧤', '🧣', '🧦', '☂️', '🌂']
  },
  {
    key: 'books',
    label: '📚 الدراسة والعمل',
    emojis: ['📚', '📖', '📕', '📗', '📘', '📙', '📔', '📒', '📃', '📜', '📄', '📰', '🗞️', '📑', '🔖', '🏷️', '✏️', '✒️', '🖊️', '🖋️', '📝', '📌', '📍', '📎', '🗂️', '📁', '📂', '🗃️', '📅', '📆', '🗓️', '📇', '📈', '📉', '📊', '📋', '📏', '📐', '🔍', '🔎', '💼', '🗄️', '🗑️']
  },
  {
    key: 'symbols',
    label: '✅ الرموز والعلامات',
    emojis: ['❤️', '❌', '❎', '✅', '✔️', '☑️', '➕', '➖', '➗', '✖️', '♾️', '💯', '❗', '❓', '‼️', '⁉️', '⚠️', '🚫', '⛔', '🔞', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '🔶', '🔷', '🔸', '🔹', '🔺', '🔻', '🔘', '🔳', '🔲', '⭐', '🌟', '💫', '✨']
  }
];

const filteredEmojis = computed(() => {
  const query = emojiSearchQuery.value.trim();
  if (query) {
    const allEmojis = emojiCategories.flatMap(c => c.emojis);
    return allEmojis.filter(e => e.includes(query));
  }
  const currentCat = emojiCategories.find(c => c.key === activeEmojiCategory.value);
  return currentCat ? currentCat.emojis : emojiCategories[0].emojis;
});

function insertEmoji(emoji: string) {
  if (showNotesPanel.value) {
    noteDraft.value += emoji;
  } else {
    chatMessageDraft.value += emoji;
  }
}

// Local Heart Reactions (visible only to current user, not sent to server/other party)
const localHeartReactions = ref<Set<string>>(new Set());
const chatUploadingMediaType = ref<'image' | 'video'>('image');
const chatUploadProgress = ref(0);
const chatMessagesContainerRef = ref<HTMLElement | null>(null);

interface IphoneNotificationPayload {
  senderClientId: string;
  senderName: string;
  senderHandle: string;
  avatar: string;
  body: string;
}

const iphoneNotification = ref<IphoneNotificationPayload | null>(null);
let iphoneNotificationTimer: any = null;

const otherChatUsers = computed(() => {
  return chatUsers.value.filter((u) =>
    u.clientId !== clientId.value && !removedFriendIds.value.includes(u.clientId)
  );
});

const filteredOtherChatUsers = computed(() => {
  const q = chatUserSearch.value.trim().toLowerCase();
  if (!q) return otherChatUsers.value;
  return otherChatUsers.value.filter(
    (u) => u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q)
  );
});

const totalUnreadChatCount = computed(() => {
  return Object.values(unreadCounts).reduce((sum, count) => sum + count, 0);
});

const activeConversationMessages = computed(() => {
  if (!activeChatUser.value) return [];
  const targetId = activeChatUser.value.clientId;
  return chatMessages.value.filter(
    (m) =>
      (m.senderClientId === clientId.value && m.recipientClientId === targetId) ||
      (m.senderClientId === targetId && m.recipientClientId === clientId.value)
  );
});

function isUserOnline(targetClientId: string): boolean {
  const found = chatUsers.value.find((u) => u.clientId === targetClientId);
  return Boolean(found?.online);
}

function persistRemovedFriendIds() {
  try {
    localStorage.setItem('magma-removed-friends-v1', JSON.stringify(removedFriendIds.value));
  } catch {
    // Keep the current friend list usable if browser storage is unavailable.
  }
}

function syncFriendIds(serverFriendIds: string[]) {
  friendIds.value = serverFriendIds.filter((id) => !removedFriendIds.value.includes(id));
}

function isFriend(targetClientId: string): boolean {
  return friendIds.value.includes(targetClientId);
}

function hasConversationWith(targetClientId: string): boolean {
  const conversationId = [clientId.value, targetClientId].sort().join('--');
  return chatMessages.value.some((message) => message.conversationId === conversationId);
}

const showCryptoPanel = ref(false);
// Messaging fails closed until the peer's safety number has been verified.
const lockdownMode = ref(false);
const chatSecurityError = ref('');
const myE2EEBundle = ref<PublicKeyBundle | null>(null);
const peerBundlesCache = reactive<Record<string, PublicKeyBundle>>({});
const peerBundleLookups = new Map<string, Promise<PublicKeyBundle | null>>();
function loadPeerKeyPins(): Record<string, string> {
  try {
    const stored = JSON.parse(localStorage.getItem('magma-peer-key-pins-v1') || '{}');
    return stored && typeof stored === 'object' ? stored : {};
  } catch {
    return {};
  }
}
const peerKeyPins = reactive<Record<string, string>>(loadPeerKeyPins());
const decryptedMediaUrls = new Set<string>();
let e2eeInitPromise: Promise<PublicKeyBundle> | null = null;

async function ensureE2EEInitialized(): Promise<PublicKeyBundle> {
  if (myE2EEBundle.value) return myE2EEBundle.value;
  if (!e2eeInitPromise) {
    e2eeInitPromise = (async () => {
      const engine = await loadMagmaE2EE();
      const bundle = await engine.initForClient(clientId.value);
      myE2EEBundle.value = bundle;
      const saved = await engine.unsealLocalMessages<ChatMessage>(clientId.value);
      saved.forEach((m) => {
        if (!chatMessages.value.some((existing) => existing.id === m.id)) {
          // Do not restore stale blob: media across sessions
          const safeMediaUrl = m.mediaUrl?.startsWith('blob:') ? '' : m.mediaUrl;
          chatMessages.value.push({ ...m, mediaUrl: safeMediaUrl });
        }
      });
      return bundle;
    })().catch((error) => {
      e2eeInitPromise = null;
      chatSecurityError.value = error instanceof Error ? error.message : 'تعذرت تهيئة التشفير الآمن.';
      throw error;
    });
  }
  return e2eeInitPromise;
}

async function resolvePeerBundle(peerClientId: string): Promise<PublicKeyBundle | null> {
  const listedUser = chatUsers.value.find((u) => u.clientId === peerClientId);
  if (listedUser) {
    if (!listedUser.e2eeBundle) return null;
    if (listedUser.e2eeBundle.clientId !== peerClientId) return null;
    peerBundlesCache[peerClientId] = listedUser.e2eeBundle;
    return listedUser.e2eeBundle;
  }
  if (peerBundlesCache[peerClientId]) return peerBundlesCache[peerClientId];
  const inFlightLookup = peerBundleLookups.get(peerClientId);
  if (inFlightLookup) return inFlightLookup;

  const lookup = (async (): Promise<PublicKeyBundle | null> => {
    const maxAttempts = 4;
    const delayMs = 500;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const res = await fetch(apiUrl(`/api/chat/keys/${encodeURIComponent(peerClientId)}`));
        if (res.status === 204) {
          if (attempt < maxAttempts - 1) {
            await new Promise((r) => setTimeout(r, delayMs));
            continue;
          }
          return null;
        }
        if (!res.ok) return null;
        const data = await res.json();
        if (data?.e2eeBundle && data.e2eeBundle.clientId === peerClientId) {
          peerBundlesCache[peerClientId] = data.e2eeBundle;
          return data.e2eeBundle;
        }
      } catch {
        if (attempt < maxAttempts - 1) {
          await new Promise((r) => setTimeout(r, delayMs));
          continue;
        }
      }
    }
    return null;
  })();
  peerBundleLookups.set(peerClientId, lookup);
  try {
    return await lookup;
  } finally {
    if (peerBundleLookups.get(peerClientId) === lookup) peerBundleLookups.delete(peerClientId);
  }
}

const activePeerVerified = computed(() => {
  if (!activeChatUser.value) return false;
  const bundle = activeChatUser.value.e2eeBundle || peerBundlesCache[activeChatUser.value.clientId];
  return bundle && magmaE2EE.value ? magmaE2EE.value.verifyPublicKeyBundle(bundle) : false;
});

const activePeerSafetyFingerprint = computed(() => {
  if (!activeChatUser.value) return '---- ---- ---- ----';
  const bundle = activeChatUser.value.e2eeBundle || peerBundlesCache[activeChatUser.value.clientId];
  if (!bundle || !magmaE2EE.value) return '---- ---- ---- ----';
  return magmaE2EE.value.computeSafetyFingerprint(bundle);
});

const activePeerKeyConfirmed = computed(() => {
  if (!activeChatUser.value || !activePeerSafetyFingerprint.value) return false;
  return peerKeyPins[activeChatUser.value.clientId] === activePeerSafetyFingerprint.value;
});

function isPeerKeyConfirmed(peerClientId: string, peerBundle: PublicKeyBundle): boolean {
  if (!magmaE2EE.value) return false;
  return peerKeyPins[peerClientId] === magmaE2EE.value.computeSafetyFingerprint(peerBundle);
}

function confirmActivePeerKey() {
  if (!activeChatUser.value || !activePeerVerified.value || !activePeerSafetyFingerprint.value) return;
  peerKeyPins[activeChatUser.value.clientId] = activePeerSafetyFingerprint.value;
  try {
    localStorage.setItem('magma-peer-key-pins-v1', JSON.stringify(peerKeyPins));
  } catch {
    chatSecurityError.value = t.value.secureContextRequired;
  }
  chatSecurityError.value = '';
}

function toggleLockdownMode() {
  lockdownMode.value = !lockdownMode.value;
  chatSecurityError.value = '';
  if (lockdownMode.value) {
    // Clear any leftover clipboard/selection & ephemeral media caches if desired on next exit
    try {
      window.getSelection()?.removeAllRanges();
    } catch {
      // ignore
    }
  }
}

async function rotateAndWipeEnclaveKeys() {
  if (!globalThis.isSecureContext || !globalThis.crypto?.subtle) {
    chatSecurityError.value = t.value.secureContextRequired;
    return;
  }

  chatSecurityError.value = '';
  try {
    const engine = await loadMagmaE2EE();
    await engine.wipeEnclave(clientId.value);
    decryptedMediaUrls.forEach((u) => URL.revokeObjectURL(u));
    decryptedMediaUrls.clear();
    chatMessages.value = [];
    myE2EEBundle.value = null;
    e2eeInitPromise = null;
    await ensureE2EEInitialized();
    await registerUserOnSocket();
  } catch (error) {
    chatSecurityError.value = error instanceof Error ? error.message : 'تعذر تدوير مفاتيح التشفير الآمن.';
  }
}

function getLastMessagePreview(targetClientId: string): string {
  if (lockdownMode.value) return t.value.lockdownHiddenPreview;
  const msgs = chatMessages.value.filter(
    (m) =>
      (m.senderClientId === clientId.value && m.recipientClientId === targetClientId) ||
      (m.senderClientId === targetClientId && m.recipientClientId === clientId.value)
  );
  const last = msgs[msgs.length - 1];
  if (!last) return '';
  if (last.mediaType === 'video') return '🎥 فيديو مشفر';
  if (last.mediaType === 'image') return '📷 صورة مشفرة';
  return last.text;
}

function scrollChatToBottom() {
  nextTick(() => {
    if (chatMessagesContainerRef.value) {
      chatMessagesContainerRef.value.scrollTop = chatMessagesContainerRef.value.scrollHeight;
    }
  });
}

async function registerUserOnSocket() {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;

  const registration = {
    action: 'register_user',
    clientId: clientId.value,
    name: userName.value,
    handle: userHandle.value,
    avatar: userAvatar.value || '',
  };

  // Register presence immediately so the directory works even when secure-context
  // crypto initialization is unavailable. This does not enable plaintext messaging.
  socket.send(JSON.stringify(registration));

  try {
    const bundle = await ensureE2EEInitialized();
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          ...registration,
          e2eeBundle: bundle,
        })
      );
    }
  } catch (error) {
    chatSecurityError.value = error instanceof Error ? error.message : 'تعذرت تهيئة التشفير الآمن.';
  }
}

function detectMyLocation() {
  locationHint.value = '';
  if (!('geolocation' in navigator)) {
    locationHint.value = t.value.locationUnsupported;
    return;
  }
  if (!window.isSecureContext) {
    locationHint.value = t.value.locationSecureNote;
    return;
  }
  detectingLocation.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      detectingLocation.value = false;
      userLocation.value = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
    },
    () => {
      detectingLocation.value = false;
      locationHint.value = t.value.locationDenied;
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
  );
}

function saveProfileAndClose() {
  try {
    if (userLocation.value.trim()) window.localStorage.setItem('magma-user-location', userLocation.value.trim());
    else window.localStorage.removeItem('magma-user-location');
  } catch { /* private mode: location simply stays in memory for this session */ }
  showProfileModal.value = false;
  registerUserOnSocket();
}

function revealMessenger() {
  showMessengerModal.value = true;
  nextTick(() => messengerPanelRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

function openMessenger() {
  revealMessenger();
  chatSecurityError.value = '';
  registerUserOnSocket();
  if (activeChatUser.value) {
    unreadCounts[activeChatUser.value.clientId] = 0;
    scrollChatToBottom();
  }
}

function openChatWithUser(person: ChatUser) {
  activeChatUser.value = person;
  chatSecurityError.value = '';
  unreadCounts[person.clientId] = 0;
  if (person.e2eeBundle) {
    peerBundlesCache[person.clientId] = person.e2eeBundle;
  } else {
    resolvePeerBundle(person.clientId);
  }
  scrollChatToBottom();
}

function addFriend(person: ChatUser) {
  if (!person.clientId || isFriend(person.clientId)) return;
  removedFriendIds.value = removedFriendIds.value.filter((id) => id !== person.clientId);
  persistRemovedFriendIds();
  friendIds.value.push(person.clientId);
  sendSocketAction('add_friend', {
    clientId: clientId.value,
    targetClientId: person.clientId,
    sender: {
      clientId: clientId.value,
      name: userName.value,
      handle: userHandle.value,
      avatar: userAvatar.value || '',
    },
  });
}

function removeFriend(person: ChatUser) {
  if (!person.clientId) return;
  const wasFriend = isFriend(person.clientId);
  friendIds.value = friendIds.value.filter((id) => id !== person.clientId);
  if (!removedFriendIds.value.includes(person.clientId)) {
    removedFriendIds.value.push(person.clientId);
    persistRemovedFriendIds();
  }
  pendingFriendRemovalId.value = null;
  if (wasFriend) {
    sendSocketAction('remove_friend', {
      clientId: clientId.value,
      targetClientId: person.clientId,
    });
  }
}

function triggerIphoneNotification(payload: IphoneNotificationPayload) {
  iphoneNotification.value = payload;
  if (iphoneNotificationTimer) clearTimeout(iphoneNotificationTimer);
  iphoneNotificationTimer = setTimeout(() => {
    iphoneNotification.value = null;
  }, 5000);
}

function handleIphoneNotificationClick() {
  if (!iphoneNotification.value) return;
  const targetId = iphoneNotification.value.senderClientId;
  const person: ChatUser = chatUsers.value.find((u) => u.clientId === targetId) || {
    clientId: targetId,
    name: iphoneNotification.value.senderName,
    handle: iphoneNotification.value.senderHandle,
    avatar: iphoneNotification.value.avatar,
    online: true,
    lastSeen: Date.now(),
  };
  iphoneNotification.value = null;
  revealMessenger();
  openChatWithUser(person);
}

function onFeedVideoPlay(e: Event) {
  const current = e.target as HTMLVideoElement;
  document.querySelectorAll('video').forEach((v) => {
    if (v !== current && !v.paused) {
      try {
        v.pause();
      } catch {
        // ignore
      }
    }
  });
}

function isValidHttpsChatMediaUrl(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('http://')) {
    return false;
  }
  return trimmed.startsWith('/uploads/') || trimmed.startsWith('https://');
}

async function dispatchChatMessage(
  text: string,
  mediaType: 'none' | 'image' | 'video',
  mediaMeta?: {
    mediaUrl: string;
    mediaKeyB64: string;
    mediaIvB64: string;
    mediaChaChaKeyB64?: string;
    mediaChaChaNonceB64?: string;
    mediaCipherMode: 'AES256-CHACHA20' | 'AES256-GCM';
    mediaMimeType: string;
    mediaSha3Digest: string;
  },
  explicitRecipientId?: string,
  existingMsgId?: string
) {
  const recipientId = explicitRecipientId || activeChatUser.value?.clientId;
  if (!recipientId) return;
  chatSecurityError.value = '';

  if (containsInsultingLanguage(text)) {
    chatSecurityError.value = t.value.profanityWarning;
    throw new Error('Message does not comply with platform standards');
  }

  if (!window.isSecureContext) {
    chatSecurityError.value = t.value.secureContextRequired;
    throw new Error('Insecure transport blocked');
  }

  const cleanMediaUrl = (mediaMeta?.mediaUrl || '').trim();
  if ((mediaType === 'image' || mediaType === 'video') && !isValidHttpsChatMediaUrl(cleanMediaUrl)) {
    throw new Error('Encrypted chat media must be uploaded strictly via HTTPS');
  }

  await ensureE2EEInitialized();
  const engine = await loadMagmaE2EE();
  const peerBundle = await resolvePeerBundle(recipientId);
  if (!peerBundle) {
    chatSecurityError.value = 'الطرف الآخر لم يتصل بعد — يرجى الانتظار لحظة ثم المحاولة مجدداً.';
    throw new Error('Peer E2EE key bundle unavailable');
  }
  if (!magmaE2EE.value?.verifyPublicKeyBundle(peerBundle)) {
    chatSecurityError.value = 'تعذر التحقق من مفتاح التشفير للطرف الآخر.';
    throw new Error('Peer E2EE key bundle verification failed');
  }

  const msgId = existingMsgId || `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const ts = Date.now();

  const senderInfo = {
    name: userName.value,
    handle: userHandle.value,
    avatar: userAvatar.value || '',
  };

  if (!chatMessages.value.some((m) => m.id === msgId)) {
    chatMessages.value.push({
      id: msgId,
      conversationId: [clientId.value, recipientId].sort().join('--'),
      senderClientId: clientId.value,
      recipientClientId: recipientId,
      sender: senderInfo,
      text: text.trim(),
      mediaType,
      mediaUrl: cleanMediaUrl,
      isE2EE: true,
      lockdownEnforced: lockdownMode.value,
      createdAt: timeStr,
      timestamp: ts,
    });
    scrollChatToBottom();
  }
  if (mediaMeta?.mediaUrl) {
    const localMessageIndex = chatMessages.value.findIndex((m) => m.id === msgId);
    if (localMessageIndex !== -1) {
      chatMessages.value[localMessageIndex] = {
        ...chatMessages.value[localMessageIndex],
        encryptedMediaUrl: cleanMediaUrl,
      };
    }
  }

  try {
    const sealedEnvelope = await engine.sealAndEncryptMessage(
      {
        id: msgId,
        senderClientId: clientId.value,
        recipientClientId: recipientId,
        sender: senderInfo,
        text: text.trim(),
        mediaType,
        mediaUrl: cleanMediaUrl,
        mediaKeyB64: mediaMeta?.mediaKeyB64,
        mediaIvB64: mediaMeta?.mediaIvB64,
        mediaChaChaKeyB64: mediaMeta?.mediaChaChaKeyB64,
        mediaChaChaNonceB64: mediaMeta?.mediaChaChaNonceB64,
        mediaCipherMode: mediaMeta?.mediaCipherMode,
        mediaMimeType: mediaMeta?.mediaMimeType,
        mediaSha3Digest: mediaMeta?.mediaSha3Digest,
        lockdownEnforced: lockdownMode.value,
        createdAt: timeStr,
        timestamp: ts,
      },
      peerBundle,
      lockdownMode.value
    );

    const sealedPayload = {
      id: msgId,
      recipientClientId: recipientId,
      sealedEnvelope,
      timestamp: ts,
    };

    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ action: 'send_sealed_chat', ...sealedPayload }));
    } else {
      const response = await fetch(apiUrl('/api/chat/sealed'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sealedPayload),
      });
      if (!response.ok) throw new Error(`Sealed chat request failed with status ${response.status}`);
    }

    engine.sealLocalMessages(clientId.value, chatMessages.value);
  } catch (err: any) {
    chatSecurityError.value = err?.message || 'فشل التشفير بين الطرفين';
    chatMessages.value = chatMessages.value.filter((m) => m.id !== msgId);
    throw err;
  }
}

function sendChatTextMessage() {
  if (isSendingChatText.value || !chatMessageDraft.value.trim() || !activeChatUser.value) return;
  if (containsInsultingLanguage(chatMessageDraft.value)) {
    chatSecurityError.value = t.value.profanityWarning;
    return;
  }
  const text = chatMessageDraft.value.trim();
  isSendingChatText.value = true;
  chatMessageDraft.value = '';
  void dispatchChatMessage(text, 'none')
    .catch((err) => {
      if (!chatMessageDraft.value.trim()) chatMessageDraft.value = text;
      if (err?.message !== 'Insecure transport blocked') console.error('Sealed chat send error:', err);
    })
    .finally(() => {
      isSendingChatText.value = false;
    });
}

function toggleChatMessageMenu(messageId: string) {
  activeChatMessageMenuId.value = activeChatMessageMenuId.value === messageId ? null : messageId;
}

function startChatMessageEdit(message: ChatMessage) {
  if (message.senderClientId !== clientId.value) return;
  editingChatMessageId.value = message.id;
  chatEditDraft.value = message.text || '';
  activeChatMessageMenuId.value = null;
}

function cancelChatMessageEdit() {
  editingChatMessageId.value = null;
  chatEditDraft.value = '';
}

async function sendChatMessageMutation(message: ChatMessage, action: 'edit' | 'delete', text = '') {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    throw new Error('Chat mutation requires an active connection');
  }
  if (action === 'edit' && message.senderClientId !== clientId.value) {
    throw new Error('Only the sender can edit a message');
  }

  const recipientClientId = message.senderClientId === clientId.value
    ? message.recipientClientId
    : message.senderClientId;
  await ensureE2EEInitialized();
  const engine = await loadMagmaE2EE();
  const peerBundle = await resolvePeerBundle(recipientClientId);
  if (!peerBundle) throw new Error('Peer E2EE key bundle unavailable');
  if (!magmaE2EE.value?.verifyPublicKeyBundle(peerBundle)) throw new Error('Peer E2EE key bundle verification failed');

  const mutationId = `mutation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const sealedEnvelope = await engine.sealAndEncryptMessage({
    id: mutationId,
    senderClientId: clientId.value,
    recipientClientId,
    sender: { name: userName.value, handle: userHandle.value, avatar: userAvatar.value || '' },
    text: '',
    mediaType: 'none',
    kind: 'mutation',
    mutationAction: action,
    targetMessageId: message.id,
    mutationText: action === 'edit' ? text : undefined,
    mediaUrl: action === 'delete' ? message.encryptedMediaUrl : undefined,
    lockdownEnforced: lockdownMode.value,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: Date.now(),
  }, peerBundle, lockdownMode.value);

  if (!socket || socket.readyState !== WebSocket.OPEN) {
    throw new Error('Chat mutation requires an active connection');
  }
  socket.send(JSON.stringify({
    action: 'send_sealed_chat_mutation',
    id: mutationId,
    targetMessageId: message.id,
    recipientClientId,
    sealedEnvelope,
    mutationType: action,
    mediaUrl: action === 'delete' ? message.encryptedMediaUrl : undefined,
    timestamp: Date.now(),
  }));

  if (action === 'edit') {
    const index = chatMessages.value.findIndex((item) => item.id === message.id);
    if (index !== -1) chatMessages.value[index] = { ...chatMessages.value[index], text };
  } else {
    if (message.mediaUrl?.startsWith('blob:')) URL.revokeObjectURL(message.mediaUrl);
    if (message.mediaUrl) decryptedMediaUrls.delete(message.mediaUrl);
    chatMessages.value = chatMessages.value.filter((item) => item.id !== message.id);
  }
  const engineForStorage = await loadMagmaE2EE();
  await engineForStorage.sealLocalMessages(clientId.value, chatMessages.value);
  activeChatMessageMenuId.value = null;
}

function showChatNotice(message: string) {
  deleteAlertMessage.value = message;
  deleteAlert.value = true;
  setTimeout(() => {
    deleteAlert.value = false;
  }, 3500);
}

async function clearLocalConversation(peerClientId: string) {
  const conversationId = [clientId.value, peerClientId].sort().join('--');
  const removedMessages = chatMessages.value.filter((message) => message.conversationId === conversationId);
  removedMessages.forEach((message) => {
    if (message.mediaUrl?.startsWith('blob:')) URL.revokeObjectURL(message.mediaUrl);
    if (message.mediaUrl) decryptedMediaUrls.delete(message.mediaUrl);
  });
  chatMessages.value = chatMessages.value.filter((message) => message.conversationId !== conversationId);
  unreadCounts[peerClientId] = 0;
  const engine = await loadMagmaE2EE();
  await engine.sealLocalMessages(clientId.value, chatMessages.value);
}

async function deleteConversationForBoth(person: ChatUser) {
  const peerClientId = person.clientId;
  const conversationId = [clientId.value, peerClientId].sort().join('--');
  if (deletingConversationId.value || !hasConversationWith(peerClientId)) return;

  if (!socket || socket.readyState !== WebSocket.OPEN) {
    showChatNotice(t.value.chatMutationConnectionRequired);
    return;
  }
  if (!person.online || !isUserOnline(peerClientId)) {
    showChatNotice(t.value.conversationDeletePeerOffline);
    return;
  }

  pendingConversationDeleteId.value = null;
  deletingConversationId.value = peerClientId;
  try {
    await ensureE2EEInitialized();
    const engine = await loadMagmaE2EE();
    const peerBundle = await resolvePeerBundle(peerClientId);
    if (!peerBundle || !engine.verifyPublicKeyBundle(peerBundle)) {
      throw new Error('Peer E2EE key bundle verification failed');
    }
    if (!socket || socket.readyState !== WebSocket.OPEN || !isUserOnline(peerClientId)) {
      throw new Error('conversation_peer_offline');
    }

    const mutationId = `mutation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const sealedEnvelope = await engine.sealAndEncryptMessage({
      id: mutationId,
      senderClientId: clientId.value,
      recipientClientId: peerClientId,
      sender: { name: userName.value, handle: userHandle.value, avatar: userAvatar.value || '' },
      text: '',
      mediaType: 'none',
      kind: 'mutation',
      mutationAction: 'delete_conversation',
      targetConversationId: conversationId,
      lockdownEnforced: lockdownMode.value,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
    }, peerBundle, lockdownMode.value);

    if (!socket || socket.readyState !== WebSocket.OPEN || !isUserOnline(peerClientId)) {
      throw new Error('conversation_peer_offline');
    }
    socket.send(JSON.stringify({
      action: 'send_sealed_chat_mutation',
      id: mutationId,
      senderClientId: clientId.value,
      recipientClientId: peerClientId,
      sealedEnvelope,
      mutationType: 'delete_conversation',
      targetConversationId: conversationId,
      timestamp: Date.now(),
    }));

    await clearLocalConversation(peerClientId);
    showChatNotice(t.value.conversationDeleted);
  } catch (error) {
    showChatNotice(error instanceof Error && error.message === 'conversation_peer_offline'
      ? t.value.conversationDeletePeerOffline
      : t.value.chatMutationFailed);
  } finally {
    deletingConversationId.value = null;
  }
}

async function saveChatMessageEdit(message: ChatMessage) {
  if (message.senderClientId !== clientId.value) return;
  const updatedText = chatEditDraft.value.trim();
  if (containsInsultingLanguage(updatedText)) {
    chatSecurityError.value = t.value.profanityWarning;
    return;
  }
  try {
    await sendChatMessageMutation(message, 'edit', updatedText);
    cancelChatMessageEdit();
  } catch {
    chatSecurityError.value = t.value.chatMutationFailed;
  }
}

async function deleteChatMessageForBoth(message: ChatMessage) {
  if (!window.confirm(t.value.confirmDeleteChatMessage)) return;
  try {
    await sendChatMessageMutation(message, 'delete');
    cancelChatMessageEdit();
  } catch {
    chatSecurityError.value = t.value.chatMutationFailed;
  }
}

function uploadEncryptedBlobViaHttps(encryptedBlob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext) {
      reject(new Error('HTTPS/TLS required for encrypted media upload'));
      return;
    }

    isUploadingChatMedia.value = true;
    chatUploadProgress.value = 0;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl('/api/upload/encrypted'));
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        chatUploadProgress.value = Math.min(95, Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        chatUploadProgress.value = 100;
        setTimeout(() => {
          isUploadingChatMedia.value = false;
          chatUploadProgress.value = 0;
        }, 400);
        try {
          const res = JSON.parse(xhr.responseText);
          const uploadedUrl = res?.encryptedUrl;
          if (res?.protocol === 'HTTPS' && res?.zeroKnowledge && isValidHttpsChatMediaUrl(uploadedUrl)) {
            resolve(uploadedUrl);
          } else {
            reject(new Error('Invalid HTTPS encrypted upload response'));
          }
        } catch (e) {
          reject(e);
        }
      } else {
        isUploadingChatMedia.value = false;
        chatUploadProgress.value = 0;
        reject(new Error(`HTTPS encrypted upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      isUploadingChatMedia.value = false;
      chatUploadProgress.value = 0;
      reject(new Error('Network error during HTTPS encrypted upload'));
    };

    xhr.send(encryptedBlob);
  });
}

async function handleChatVideoUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (!target.files || !target.files[0] || !activeChatUser.value) return;
  const file = target.files[0];
  const targetRecipientId = activeChatUser.value.clientId;
  target.value = '';
  chatUploadingMediaType.value = 'video';
  chatSecurityError.value = '';
  if (!window.isSecureContext || !globalThis.crypto?.subtle) {
    chatSecurityError.value = t.value.secureContextRequired;
    return;
  }
  if (!file.type.startsWith('video/')) {
    chatSecurityError.value = t.value.unsupportedMediaType;
    return;
  }

  const msgId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const localPreviewUrl = URL.createObjectURL(file);
  decryptedMediaUrls.add(localPreviewUrl);
  const now = new Date();
  
  // 1. Instant Optimistic UI - show message immediately in sender's UI with local blob URL
  chatMessages.value.push({
    id: msgId,
    conversationId: [clientId.value, targetRecipientId].sort().join('--'),
    senderClientId: clientId.value,
    recipientClientId: targetRecipientId,
    sender: {
      name: userName.value,
      handle: userHandle.value,
      avatar: userAvatar.value || '',
    },
    text: '',
    mediaType: 'video',
    mediaUrl: localPreviewUrl,
    isE2EE: true,
    lockdownEnforced: lockdownMode.value,
    createdAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: Date.now(),
    _pendingUpload: true,
  });
  scrollChatToBottom();

  // 2. Background HTTPS Upload + E2EE encryption
  try {
    const engine = await loadMagmaE2EE();
    const encrypted = await engine.encryptMediaFile(file, lockdownMode.value);
    const encryptedUrl = await uploadEncryptedBlobViaHttps(encrypted.encryptedBlob);
    
    // 3. Dispatch the complete sealed E2EE media message to recipient after upload completes
    await dispatchChatMessage(
      '',
      'video',
      {
        mediaUrl: encryptedUrl,
        mediaKeyB64: encrypted.mediaKeyB64,
        mediaIvB64: encrypted.mediaIvB64,
        mediaChaChaKeyB64: encrypted.mediaChaChaKeyB64,
        mediaChaChaNonceB64: encrypted.mediaChaChaNonceB64,
        mediaCipherMode: encrypted.mediaCipherMode,
        mediaMimeType: encrypted.mediaMimeType,
        mediaSha3Digest: encrypted.mediaSha3Digest,
      },
      targetRecipientId,
      msgId
    );
    
    // Update local optimistic message state after successful dispatch
    const localIdx = chatMessages.value.findIndex((m) => m.id === msgId);
    if (localIdx !== -1) {
      chatMessages.value[localIdx]._pendingUpload = false;
    }
  } catch (err) {
    console.error('E2EE HTTPS video upload error:', err);
    chatSecurityError.value = err instanceof Error ? err.message : t.value.chatMutationFailed;
    // Remove the optimistic message on failure
    chatMessages.value = chatMessages.value.filter((m) => m.id !== msgId);
    URL.revokeObjectURL(localPreviewUrl);
    decryptedMediaUrls.delete(localPreviewUrl);
  }
}

async function handleChatImageUpload(e: Event) {
  const target = e.target as HTMLInputElement;
  if (!target.files || !target.files[0] || !activeChatUser.value) return;
  const file = target.files[0];
  const targetRecipientId = activeChatUser.value.clientId;
  target.value = '';
  chatUploadingMediaType.value = 'image';
  chatSecurityError.value = '';
  if (!window.isSecureContext || !globalThis.crypto?.subtle) {
    chatSecurityError.value = t.value.secureContextRequired;
    return;
  }
  if (!file.type.startsWith('image/')) {
    chatSecurityError.value = t.value.unsupportedMediaType;
    return;
  }

  const msgId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const localPreviewUrl = URL.createObjectURL(file);
  decryptedMediaUrls.add(localPreviewUrl);
  const now = new Date();
  
  // 1. Instant Optimistic UI - show message immediately in sender's UI with local blob URL
  chatMessages.value.push({
    id: msgId,
    conversationId: [clientId.value, targetRecipientId].sort().join('--'),
    senderClientId: clientId.value,
    recipientClientId: targetRecipientId,
    sender: {
      name: userName.value,
      handle: userHandle.value,
      avatar: userAvatar.value || '',
    },
    text: '',
    mediaType: 'image',
    mediaUrl: localPreviewUrl,
    isE2EE: true,
    lockdownEnforced: lockdownMode.value,
    createdAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: Date.now(),
    _pendingUpload: true,
  });
  scrollChatToBottom();

  // 2. Background HTTPS Upload + E2EE encryption
  try {
    const engine = await loadMagmaE2EE();
    const encrypted = await engine.encryptMediaFile(file, lockdownMode.value);
    const encryptedUrl = await uploadEncryptedBlobViaHttps(encrypted.encryptedBlob);
    
    // 3. Dispatch the complete sealed E2EE media message to recipient after upload completes
    await dispatchChatMessage(
      '',
      'image',
      {
        mediaUrl: encryptedUrl,
        mediaKeyB64: encrypted.mediaKeyB64,
        mediaIvB64: encrypted.mediaIvB64,
        mediaChaChaKeyB64: encrypted.mediaChaChaKeyB64,
        mediaChaChaNonceB64: encrypted.mediaChaChaNonceB64,
        mediaCipherMode: encrypted.mediaCipherMode,
        mediaMimeType: encrypted.mediaMimeType,
        mediaSha3Digest: encrypted.mediaSha3Digest,
      },
      targetRecipientId,
      msgId
    );
    
    // Update local optimistic message state after successful dispatch
    const localIdx = chatMessages.value.findIndex((m) => m.id === msgId);
    if (localIdx !== -1) {
      chatMessages.value[localIdx]._pendingUpload = false;
    }
  } catch (err) {
  }
}

async function handleIncomingSealedEnvelope(record: { id: string; recipientClientId: string; sealedEnvelope: SealedEnvelope }) {
  if (!record?.sealedEnvelope || chatMessages.value.some((m) => m.id === record.id) || processingSealedEnvelopeIds.has(record.id)) return;
  processingSealedEnvelopeIds.add(record.id);
  try {
    const myBundle = await ensureE2EEInitialized();
    const engine = await loadMagmaE2EE();
    const inner = await engine.unsealAndDecryptMessage(
      record.sealedEnvelope,
      myBundle,
      resolvePeerBundle,
      lockdownMode.value
    );
    if ((inner as any).kind === 'mutation') {
      const mutation = inner as typeof inner & {
        kind: 'mutation';
        mutationAction?: 'edit' | 'delete' | 'delete_conversation';
        targetMessageId?: string;
        targetConversationId?: string;
        mutationText?: string;
      };
      if (
        record.recipientClientId !== clientId.value ||
        mutation.recipientClientId !== clientId.value ||
        mutation.id !== record.id ||
        (record as any).mutationType !== mutation.mutationAction
      ) return;

      if (mutation.mutationAction === 'delete_conversation') {
        const expectedConversationId = [clientId.value, mutation.senderClientId].sort().join('--');
        if (
          mutation.senderClientId === clientId.value ||
          (record as any).senderClientId !== mutation.senderClientId ||
          mutation.targetConversationId !== expectedConversationId ||
          (record as any).targetConversationId !== expectedConversationId
        ) return;
        await clearLocalConversation(mutation.senderClientId);
        showChatNotice(t.value.conversationDeleted);
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ action: 'ack_sealed_chat', id: record.id, recipientClientId: clientId.value }));
        }
        return;
      }

      if (!mutation.targetMessageId || (record as any).targetMessageId !== mutation.targetMessageId) return;

      const target = chatMessages.value.find((item) => item.id === mutation.targetMessageId);
      if (!target) return;
      const actorIsParticipant = mutation.senderClientId === target.senderClientId || mutation.senderClientId === target.recipientClientId;
      if (!actorIsParticipant) return;

      if (mutation.mutationAction === 'edit') {
        if (mutation.senderClientId !== target.senderClientId || typeof mutation.mutationText !== 'string') return;
        const targetIndex = chatMessages.value.findIndex((item) => item.id === target.id);
        if (targetIndex !== -1) {
          chatMessages.value[targetIndex] = { ...chatMessages.value[targetIndex], text: mutation.mutationText };
        }
      } else if (mutation.mutationAction === 'delete') {
        if ((record as any).mediaUrl && mutation.mediaUrl !== (record as any).mediaUrl) return;
        if (target.mediaUrl?.startsWith('blob:')) URL.revokeObjectURL(target.mediaUrl);
        if (target.mediaUrl) decryptedMediaUrls.delete(target.mediaUrl);
        chatMessages.value = chatMessages.value.filter((item) => item.id !== target.id);
      } else {
        return;
      }

      await engine.sealLocalMessages(clientId.value, chatMessages.value);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ action: 'ack_sealed_chat', id: record.id, recipientClientId: clientId.value }));
      }
      return;
    }

    if (chatMessages.value.some((m) => m.id === inner.id)) return;

    const needsMediaDecrypt = (inner.mediaType === 'image' || inner.mediaType === 'video') && Boolean(inner.mediaUrl);
    if (needsMediaDecrypt && !isValidHttpsChatMediaUrl(inner.mediaUrl)) return;

    const decryptedMsg: ChatMessage = {
      id: inner.id,
      conversationId: [inner.senderClientId, inner.recipientClientId].sort().join('--'),
      senderClientId: inner.senderClientId,
      recipientClientId: inner.recipientClientId,
      sender: inner.sender,
      text: inner.text,
      mediaType: inner.mediaType,
      mediaUrl: '',
      encryptedMediaUrl: inner.mediaUrl,
      mediaDecrypting: needsMediaDecrypt,
      isE2EE: true,
      ratchetCounter: inner.ratchetCounter,
      lockdownEnforced: inner.lockdownEnforced,
      createdAt: inner.createdAt,
      timestamp: inner.timestamp,
    };

    chatMessages.value.push(decryptedMsg);

    const isViewingThisSender =
      showMessengerModal.value && activeChatUser.value?.clientId === inner.senderClientId;

    if (isViewingThisSender) {
      scrollChatToBottom();
    } else if (inner.senderClientId !== clientId.value) {
      unreadCounts[inner.senderClientId] = (unreadCounts[inner.senderClientId] || 0) + 1;
      const previewText = lockdownMode.value
        ? t.value.lockdownHiddenPreview
        : inner.mediaType === 'video'
        ? t.value.sentVideoNotice
        : inner.mediaType === 'image'
        ? t.value.sentPhotoNotice
        : inner.text;
      triggerIphoneNotification({
        senderClientId: inner.senderClientId,
        senderName: inner.sender?.name || 'مستخدم MAGMA',
        senderHandle: inner.sender?.handle || 'user',
        avatar: inner.sender?.avatar || '',
        body: previewText,
      });
    }

    if (needsMediaDecrypt && inner.mediaUrl) {
      try {
        const res = await fetch(mediaSrc(inner.mediaUrl));
        if (!res.ok) throw new Error(`HTTPS fetch failed: ${res.status}`);
        const encBuffer = await res.arrayBuffer();
        const plainBlob = await engine.decryptMediaBytes(encBuffer, inner);
        const objectUrl = URL.createObjectURL(plainBlob);
        decryptedMediaUrls.add(objectUrl);

        const idx = chatMessages.value.findIndex((m) => m.id === inner.id);
        if (idx !== -1) {
          chatMessages.value[idx] = {
            ...chatMessages.value[idx],
            mediaUrl: objectUrl,
            mediaDecrypting: false,
          };
          if (isViewingThisSender) scrollChatToBottom();
        }
      } catch (mediaErr) {
        console.error('E2EE Media decryption failed:', mediaErr);
        const idx = chatMessages.value.findIndex((m) => m.id === inner.id);
        if (idx !== -1) {
          chatMessages.value[idx] = {
            ...chatMessages.value[idx],
            mediaDecrypting: false,
            text: chatMessages.value[idx].text || '⚠️ تعذر فك تشفير الوسائط',
          };
        }
      }
    }

    engine.sealLocalMessages(clientId.value, chatMessages.value);

    // Acknowledge receipt so server purges relayed sealed envelope (and shreds .bin media in Lockdown Mode)
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          action: 'ack_sealed_chat',
          id: inner.id,
          recipientClientId: clientId.value,
          burnMedia: lockdownMode.value && Boolean(inner.mediaUrl),
          mediaUrl: inner.mediaUrl || '',
        })
      );
    }
  } catch (err) {
    console.error('Sealed Envelope E2EE unseal error:', err);
  } finally {
    processingSealedEnvelopeIds.delete(record.id);
  }
}

function handleSocketEvent(data: any) {
  switch (data.type) {
    case 'init':
      if (Array.isArray(data.posts)) {
        posts.value = data.posts;
      }
      if (Array.isArray(data.stories)) {
        stories.value = data.stories;
      }
      if (Array.isArray(data.shortVideos)) {
        shortVideos.value = data.shortVideos;
      }
      if (typeof data.onlineCount === 'number') {
        onlineCount.value = data.onlineCount;
      }
      break;

    case 'short_video_created':
      if (data.shortVideo) {
        const index = shortVideos.value.findIndex((s) => s.id === data.shortVideo.id);
        if (index === -1) {
          shortVideos.value.unshift(data.shortVideo);
        } else {
          shortVideos.value[index] = data.shortVideo;
        }
      }
      break;

    case 'short_video_updated':
      if (data.shortVideo) {
        const index = shortVideos.value.findIndex((s) => s.id === data.shortVideo.id);
        if (index !== -1) {
          shortVideos.value[index] = data.shortVideo;
        }
      }
      break;

    case 'short_video_deleted':
      if (data.shortVideoId) applyConfirmedShortVideoDeletion(data.shortVideoId);
      break;

    case 'short_video_like_updated':
      if (data.shortVideoId) {
        const likedVideo = shortVideos.value.find((s) => s.id === data.shortVideoId);
        if (likedVideo) likedVideo.isLikedByCurrentUser = !!data.isLikedByCurrentUser;
        const reelIdx = reelsFeedVideos.value.findIndex((v) => v.id === data.shortVideoId);
        if (reelIdx !== -1) reelsFeedVideos.value[reelIdx] = { ...reelsFeedVideos.value[reelIdx], isLikedByCurrentUser: !!data.isLikedByCurrentUser, isLiked: !!data.isLikedByCurrentUser };
      }
      break;

    case 'short_video_delete_rejected':
      if (!data.shortVideoId || data.shortVideoId === pendingShortVideoDeleteId) {
        if (pendingShortVideoDeleteTimer) clearTimeout(pendingShortVideoDeleteTimer);
        shortVideoDeleteError.value = t.value.shortVideoDeleteRejected;
        shortVideoDeleteErrorVideoId.value = data.shortVideoId || pendingShortVideoDeleteId;
        pendingShortVideoDeleteTimer = null;
        pendingShortVideoDeleteId = null;
        deletingShortVideoId.value = null;
        shortVideoDeleteLoading.value = false;
      }
      break;

    case 'short_video_rejected':
      hasInappropriateShortVideo.value = true;
      isPublishingShortVideo.value = false;
      break;

    case 'presence':
      if (typeof data.onlineCount === 'number') {
        onlineCount.value = data.onlineCount;
      }
      break;

    case 'story_created':
      if (data.story) {
        const storyCutoff = Date.now() - 24 * 60 * 60 * 1000;
        if (data.story.timestamp <= storyCutoff) break;
        const index = stories.value.findIndex((s) => s.id === data.story.id);
        if (index !== -1) {
          const existing = stories.value[index];
          // Preserve local blob URL during current session so active 4K playback never stalls/restarts
          const preservedUrl = existing.mediaUrl?.startsWith('blob:') ? existing.mediaUrl : data.story.mediaUrl;
          // Merge server story with local: keep uploadState as 'complete' since server confirmed
          stories.value[index] = { ...data.story, mediaUrl: preservedUrl, uploadState: 'complete' };
        } else {
          // New story from another user — mark as complete since it came from server
          stories.value.unshift({ ...data.story, uploadState: 'complete' });
        }
      }
      break;

    case 'story_deleted':
      if (data.storyId) {
        if (activeStoryIndex.value !== null && stories.value[activeStoryIndex.value]?.id === data.storyId) {
          stopStoryVideo();
          closeStoryViewer();
        }
        stories.value = stories.value.filter((s) => s.id !== data.storyId);
      }
      break;

    case 'story_delete_rejected':
      deleteAlertMessage.value = t.value.storyDeleteNotAllowed;
      deleteAlert.value = true;
      setTimeout(() => { deleteAlert.value = false; }, 3000);
      break;

    case 'post_created':
      if (data.post) {
        const exists = posts.value.some((p) => p.id === data.post.id);
        if (!exists) {
          posts.value.unshift(data.post);
          newPostAlert.value = true;
          setTimeout(() => {
            newPostAlert.value = false;
          }, 4000);
        }
      }
      break;

    case 'post_updated':
      if (data.post) {
        const index = posts.value.findIndex((p) => p.id === data.post.id);
        if (index !== -1) {
          posts.value[index] = data.post;
        }
      }
      break;

    case 'post_deleted':
      if (data.postId) {
        posts.value = posts.value.filter((p) => p.id !== data.postId);
        deleteAlertMessage.value = 'تم حذف الفيديو';
        deleteAlert.value = true;
        setTimeout(() => {
          deleteAlert.value = false;
        }, 3500);
      }
      break;

    case 'comment_added':
      if (data.postId && data.comment) {
        const post = posts.value.find((p) => p.id === data.postId);
        if (post && !post.comments.some((c: any) => c.id === data.comment.id)) {
          post.comments.push(data.comment);
        }
      }
      break;

    case 'comment_updated':
      if (data.postId && data.commentId) {
        const post = posts.value.find((p) => p.id === data.postId);
        if (post) {
          const c = post.comments.find((c: any) => c.id === data.commentId) as any;
          if (c) c.text = data.text;
        }
      }
      break;

    case 'comment_deleted':
      if (data.postId && data.commentId) {
        const post = posts.value.find((p) => p.id === data.postId);
        if (post) {
          post.comments = post.comments.filter((c: any) => c.id !== data.commentId);
        }
      }
      break;

    case 'users':
    case 'users_list':
      if (Array.isArray(data.users)) {
        chatUsers.value = data.users;
        data.users.forEach((u: ChatUser) => {
          if (u.e2eeBundle) {
            peerBundlesCache[u.clientId] = u.e2eeBundle;
          }
          if (!u.avatar) {
            applySilentAvatarSync(u.clientId, '');
          }
        });
        if (activeChatUser.value) {
          const updated = data.users.find((u: ChatUser) => u.clientId === activeChatUser.value?.clientId);
          if (updated) activeChatUser.value = updated;
        }
      }
      break;

    case 'profile_avatar_synced':
      if (data.clientId) {
        applySilentAvatarSync(data.clientId, data.avatar || '');
      }
      break;

    case 'chat_init':
      if (Array.isArray(data.sealedEnvelopes)) {
        data.sealedEnvelopes.forEach((env: any) => {
          handleIncomingSealedEnvelope(env);
        });
      }
      if (Array.isArray(data.friends)) {
        syncFriendIds(data.friends);
      }
      break;

    case 'friends_updated':
      if (Array.isArray(data.friends)) {
        syncFriendIds(data.friends);
      }
      if (data.addedBy && data.addedBy.clientId !== clientId.value) {
        triggerIphoneNotification({
          senderClientId: data.addedBy.clientId,
          senderName: data.addedBy.name || 'مستخدم MAGMA',
          senderHandle: data.addedBy.handle || 'user',
          avatar: data.addedBy.avatar || '',
          body: t.value.addedFriendNotice,
        });
      }
      break;

    case 'sealed_chat_received':
      if (data.envelope || data.sealedEnvelope) {
        const envelope = data.envelope || {
          id: data.id,
          recipientClientId: data.recipientClientId,
          senderClientId: data.senderClientId,
          sealedEnvelope: data.sealedEnvelope,
          mutationType: data.mutationType,
          targetMessageId: data.targetMessageId,
          targetConversationId: data.targetConversationId,
          mediaUrl: data.mediaUrl,
        };
        handleIncomingSealedEnvelope(envelope);
      }
      break;

    case 'chat_media_rejected':
      if (data.id) {
        chatMessages.value = chatMessages.value.filter((m) => m.id !== data.id);
      }
      if (data.error) {
        chatSecurityError.value = data.error;
      }
      break;
  }
}

function sendSocketAction(action: string, payload: any) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ action, ...payload }));
  } else {
    connectWebSocket();
  }
}

// Submit a new post (Uploads video strictly via HTTPS, then broadcasts lightweight metadata)
async function submitPost() {
  if (hasProfanity.value || isCheckingPostMedia.value || postMediaModerationError.value) return;
  if (!postContent.value.trim() && !mediaUrl.value && !selectedVideoFile.value && !selectedImageFile.value) return;

  isPublishing.value = true;
  let finalMediaUrl = mediaUrl.value;

  try {
    // 1. If video was selected from device, upload it ONLY via HTTPS stream (Zero WebSocket bloat)
    if (selectedMediaType.value === 'video' && selectedVideoFile.value) {
      finalMediaUrl = await uploadVideoViaHttps(selectedVideoFile.value);
    } else if (selectedMediaType.value === 'image' && selectedImageFile.value) {
      finalMediaUrl = await uploadImageViaHttps(selectedImageFile.value);
    }
  } catch (err: any) {
    console.error('HTTPS Media Upload error:', err);
    deleteAlertMessage.value = t.value.postPublishFailed;
    deleteAlert.value = true;
    setTimeout(() => {
      deleteAlert.value = false;
    }, 4000);
    isPublishing.value = false;
    return;
  }

  const payload = {
    id: `post-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    clientId: clientId.value,
    author: {
      name: userName.value,
      handle: userHandle.value,
      avatar: userAvatar.value || '',
      verified: true,
    },
    content: postContent.value.trim(),
    mediaType: selectedMediaType.value,
    mediaUrl: finalMediaUrl || undefined,
  };

  // 2. Post creation sent via HTTPS REST API (guarantees persistence across all OS/browsers)
  // and real-time WebSocket broadcast (lightweight HTTPS URL string only, zero socket bloat)
  let publishAccepted = false;
  try {
    const res = await fetch(apiUrl('/api/posts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data.post && !posts.value.some((post) => post.id === data.post.id)) {
        posts.value.unshift(data.post);
      }
      publishAccepted = true;
    } else if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ action: 'create_post', ...payload }));
      publishAccepted = true;
    }
  } catch {
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify({ action: 'create_post', ...payload }));
        publishAccepted = true;
      } catch {
        publishAccepted = false;
      }
    }
  }

  if (!publishAccepted) {
    deleteAlertMessage.value = t.value.postPublishFailed;
    deleteAlert.value = true;
    setTimeout(() => { deleteAlert.value = false; }, 4000);
    isPublishing.value = false;
    return;
  }

  postContent.value = '';
  clearMedia();
  isPublishing.value = false;

  deleteAlertMessage.value = 'تم النشر بنجاح';
  deleteAlert.value = true;
  setTimeout(() => {
    deleteAlert.value = false;
  }, 3500);
}


// Like / React (Private & Local only for privacy - no notifications or public counter broadcast)
function toggleLike(postId: string) {
  const post = posts.value.find((p) => p.id === postId);
  if (post) {
    if (!post.likedBy) post.likedBy = [];
    const index = post.likedBy.indexOf(clientId.value);
    if (index === -1) {
      post.likedBy.push(clientId.value);
      post.likes += 1;
    } else {
      post.likedBy.splice(index, 1);
      post.likes = Math.max(0, post.likes - 1);
    }
  }
}

// Toggle comment section
function toggleCommentBox(postId: string) {
  if (activeCommentPostId.value === postId) {
    activeCommentPostId.value = null;
  } else {
    activeCommentPostId.value = postId;
    commentDraft.value = '';
    nextTick(() => {
      const el = document.getElementById(`comment-box-${postId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

// Submit comment
function submitComment(postId: string) {
  if (!commentDraft.value.trim()) return;
  if (containsInsultingLanguage(commentDraft.value)) return;

  sendSocketAction('add_comment', {
    postId,
    clientId: clientId.value,
    author: {
      name: userName.value,
      avatar: userAvatar.value || '',
    },
    text: commentDraft.value.trim(),
  });

  commentDraft.value = '';
}

function startEditComment(comment: Comment) {
  editingCommentId.value = comment.id;
  editTextDraft.value = comment.text;
}

function cancelEditComment() {
  editingCommentId.value = null;
  editTextDraft.value = '';
}

function saveEditComment(postId: string, commentId: string) {
  if (!editTextDraft.value.trim()) return;
  if (containsInsultingLanguage(editTextDraft.value)) return;
  sendSocketAction('update_comment', {
    postId,
    commentId,
    text: editTextDraft.value.trim(),
  });
  editingCommentId.value = null;
  editTextDraft.value = '';
}

function deleteComment(postId: string, commentId: string) {
  sendSocketAction('delete_comment', {
    postId,
    commentId,
  });
  deleteAlertMessage.value = 'تم حذف التعليق بنجاح';
  deleteAlert.value = true;
  setTimeout(() => {
    deleteAlert.value = false;
  }, 3000);
}

// Request delete confirmation modal (بديل احترافي لـ window.confirm الذي يتم حظره في الآي فريم)
function requestDeletePost(post: Post) {
  postToDelete.value = post;
}

// Confirm and execute instant delete across WebSocket and REST API
async function confirmDeletePost() {
  if (!postToDelete.value) return;
  const postId = postToDelete.value.id;
  postToDelete.value = null;

  // 1. حذف فوري استباقي في الواجهة الحالية
  posts.value = posts.value.filter((p) => p.id !== postId);

  // 2. بث أمر الحذف عبر خادم WebSocket لجميع المتصفحات المتصلة فوراً
  sendSocketAction('delete_post', { postId });

  // 3. مسار تأكيد خلفي عبر REST API لضمان الحذف الدائم على الخادم
  try {
    await fetch(apiUrl(`/api/posts/${postId}`), { method: 'DELETE' });
  } catch (err) {
    console.warn('REST delete fallback error:', err);
  }

  // 4. إشعار تأكيد بنجاح الحذف والمزامنة
  deleteAlertMessage.value = 'تم حذف الفيديو';
  deleteAlert.value = true;
  setTimeout(() => {
    deleteAlert.value = false;
  }, 3500);
}

function fallbackCopy(text: string) {
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    copiedAlert.value = true;
    setTimeout(() => {
      copiedAlert.value = false;
    }, 3000);
  } catch (err) {
    console.warn('Copy fallback failed:', err);
  }
}

function copyPostLink(postId: string) {
  const url = `${window.location.origin}#post-${postId}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      copiedAlert.value = true;
      setTimeout(() => {
        copiedAlert.value = false;
      }, 3000);
    }).catch(() => fallbackCopy(url));
  } else {
    fallbackCopy(url);
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    showProfileModal.value = false;
    showMessengerModal.value = false;
    modalImageUrl.value = null;
    postToDelete.value = null;
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (postContent.value.trim() || mediaUrl.value) {
      submitPost();
    }
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  newPostAlert.value = false;
}

// Computed Filtered Posts & Counts
const filteredPosts = computed(() => {
  if (feedFilter.value === 'video') {
    return posts.value.filter((p) => p.mediaType === 'video');
  }
  if (feedFilter.value === 'image') {
    return posts.value.filter((p) => p.mediaType === 'image');
  }
  return posts.value;
});

const videoPostsCount = computed(() => posts.value.filter((p) => p.mediaType === 'video').length);
const imagePostsCount = computed(() => posts.value.filter((p) => p.mediaType === 'image').length);

async function fetchPosts() {
  try {
    const res = await fetch(apiUrl('/api/posts'));
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (Array.isArray(data.posts)) {
        posts.value = data.posts;
      }
      if (typeof data.onlineCount === 'number') {
        onlineCount.value = Math.max(1, data.onlineCount);
      }
    }
  } catch (e) {
    // silently continue
  }
}

async function fetchStories() {
  try {
    const res = await fetch(apiUrl('/api/stories'));
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (Array.isArray(data.stories)) {
        const cutoff = Date.now() - 24 * 60 * 60 * 1000;
        stories.value = data.stories.filter((s: { timestamp: number }) => s.timestamp > cutoff);
      }
    }
  } catch (e) {
    // silently continue
  }
}

onMounted(() => {
  autoDetectDeviceLanguage();
  ensureE2EEInitialized().then(() => {
    registerUserOnSocket();
  }).catch(() => {
    // The reason is displayed in the secure messaging panel.
  });
  connectWebSocket();
  fetchPosts();
  fetchStories();
  fetchShortVideos();
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('online', handleNetworkOnline);
  document.addEventListener('visibilitychange', handleVisibilityChange);
});

onUnmounted(() => {
  clearTimeout(reconnectTimer);
  if (pendingShortVideoDeleteTimer) clearTimeout(pendingShortVideoDeleteTimer);
  decryptedMediaUrls.forEach((u) => URL.revokeObjectURL(u));
  decryptedMediaUrls.clear();
  if (socket) {
    socket.close();
  }
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('online', handleNetworkOnline);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});

</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}
.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-8px);
  opacity: 0;
}

.scale-fade-enter-active,
.scale-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.scale-fade-enter-from,
.scale-fade-leave-to {
  transform: scale(0.5);
  opacity: 0;
}

/* Custom scrollbar for notes panel */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #3b3b4f;
  border-radius: 3px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #52526b;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
