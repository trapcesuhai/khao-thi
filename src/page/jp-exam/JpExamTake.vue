<template>
  <div ref="wrapperRef" class="take" :class="{ 'is-result': done, 'is-intro': !entered && !done }" v-loading="loading">
    <div v-if="!entered && !done" class="orbit" aria-hidden="true">
      <span class="blob blob-a" />
      <span class="blob blob-b" />
      <span class="blob blob-c" />
      <span class="ring" />
    </div>
    <div v-if="seatLost" class="exam-lock">
      <div class="exam-lock-card">
        <h2>Máy khác đã vào thi</h2>
        <p>Mã này đang được dùng để làm bài trên một máy khác. Tab này không làm tiếp được.</p>
      </div>
    </div>

    <section v-if="!paper" class="card empty">
      Không tải được bài thi.
      <button v-if="isPractice" type="button" class="btn-close" @click="goBack">Quay lại</button>
    </section>

    <section v-else-if="done" class="result-page">
      <div class="result-sheet">
        <h1>KẾT QUẢ THI</h1>
        <div v-if="showResultWho" class="result-who">
          <strong>{{ candidateName }}</strong>
          <span v-if="candidateCode && candidateCode !== '—'" class="result-code">Mã dự thi: <el-tag type="primary" effect="light" round>{{ candidateCode }}</el-tag></span>
        </div>
        <p class="result-lead">{{ resultCongrats }}</p>
        <p v-if="resultWorkTime" class="result-time">Thời gian làm bài: <strong>{{ resultWorkTime.used }}</strong>/{{ resultWorkTime.total }} phút</p>
        <p class="result-lead">Bên dưới là kết quả thi của bạn, vui lòng xác nhận giáo viên hoặc nhân viên tư vấn để hoàn thành các thủ tục thi (nếu có) của bạn.</p>

        <div class="gauge" :class="{ 'is-jft': !!resultLevel }">
          <div class="gauge-bubble" :style="bubbleStyle">{{ formatScore(earnedScore) }}</div>
          <div class="gauge-track">
            <i v-if="!resultLevel" class="gauge-fill" :style="{ width: scorePercent + '%' }" />
          </div>
          <div v-if="resultLevel" class="gauge-scale is-jft">
            <span class="gauge-bound">{{ JFT_SCALE_MIN }}</span>
            <span
              v-for="mark in JFT_SCALE_MARKS"
              :key="mark.level"
              class="gauge-mark"
              :style="{ left: jftScalePercent(mark.min) + '%' }"
            >
              <i />
              <b>{{ mark.min }}</b>
              <small>{{ mark.level }}</small>
            </span>
            <span class="gauge-bound">{{ JFT_SCALE_MAX }}</span>
          </div>
          <div v-else class="gauge-scale">
            <span>0</span>
            <span v-if="passScore != null" class="gauge-pass" :style="{ left: passPercent + '%' }">{{ formatScore(passScore) }}</span>
            <span>{{ formatScore(totalScore) }}</span>
          </div>
        </div>

        <div class="stat-box" :class="{ triple: passScore != null || !!resultLevel }">
          <div>
            <small>Số điểm thi được</small>
            <strong>{{ formatScore(earnedScore) }}</strong>
          </div>
          <div>
            <small>Tổng điểm của đề</small>
            <strong>{{ formatScore(totalScore) }}</strong>
          </div>
          <div v-if="resultLevel">
            <small>Kết quả</small>
            <strong :class="resultLevel === 'Chưa đạt A1' ? 'is-fail' : 'is-pass'">{{ resultLevel }}</strong>
          </div>
          <div v-else-if="passScore != null">
            <small>Điểm đậu</small>
            <strong>{{ formatScore(passScore) }}</strong>
          </div>
        </div>
        <p v-if="verdict.judged && !resultLevel" class="result-verdict" :class="{ fail: !verdict.passed }">
          <span>{{ verdict.passed ? 'Đậu' : 'Rớt' }}</span>
          <span v-if="verdict.fails.length" class="result-info" tabindex="0" aria-label="Chi tiết chưa đạt">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.6" />
              <path d="M10 9.1v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              <circle cx="10" cy="6.2" r="0.9" fill="currentColor" />
            </svg>
            <ul class="result-fails">
              <li v-for="(item, index) in verdict.fails" :key="`${item.kind}-${index}`">{{ item.label }}: {{ formatScore(item.earned) }} &lt; {{ formatScore(item.min) }}</li>
            </ul>
          </span>
        </p>

        <h2>Số điểm từng phần</h2>
        <div v-for="section in resultSections" :key="section.name" class="part-row">
          <span>{{ section.name }}</span>
          <div class="part-track">
            <div class="part-fill" :style="{ width: section.percent + '%' }">
              <em v-if="section.percent >= 24">{{ section.percent }}%</em>
            </div>
            <em v-if="section.percent < 24" class="outside" :style="{ left: section.percent + '%' }">{{ section.percent }}%</em>
          </div>
        </div>

        <button type="button" class="btn-close" @click="closeResult">Đóng</button>
      </div>
    </section>

    <section v-else-if="!entered" class="card intro confirm-card">
      <h1 class="confirm-title">{{ isPractice ? 'THI THỬ' : 'XÁC NHẬN THÔNG TIN THI' }}</h1>

      <div v-if="!isPractice" class="confirm-grid">
        <div class="confirm-col">
          <span class="confirm-label">Mã dự thi</span>
          <strong class="confirm-val">{{ candidateCode }}</strong>
        </div>
        <div class="confirm-col">
          <span class="confirm-label">Họ và tên</span>
          <strong class="confirm-val">{{ candidateName }}</strong>
        </div>
        <div class="confirm-col">
          <span class="confirm-label">Giới tính</span>
          <strong class="confirm-val">{{ candidateGender }}</strong>
        </div>
        <div class="confirm-col">
          <span class="confirm-label">Ngày tháng năm sinh</span>
          <strong class="confirm-val">{{ candidateDob }}</strong>
        </div>
      </div>

      <div v-if="!isPractice" class="confirm-divider"></div>

      <div class="confirm-info-list">
        <div class="confirm-info-item">
          <span class="confirm-info-label">Thời gian thi :</span>
          <strong class="confirm-info-val">{{ examWhenLabel }}</strong>
        </div>
        <div class="confirm-info-item">
          <span class="confirm-info-label">Thời gian làm bài :</span>
          <strong class="confirm-info-val">{{ formattedDuration }}</strong>
        </div>
        <div class="confirm-info-item">
          <span class="confirm-info-label">Loại kì thi :</span>
          <strong class="confirm-info-val">{{ examTypeName }}</strong>
        </div>
        <div v-if="!isJftExam" class="confirm-info-item">
          <span class="confirm-info-label">Cấp độ :</span>
          <strong class="confirm-info-val">{{ examLevel }}</strong>
        </div>
        <div class="confirm-info-item">
          <span class="confirm-info-label">Nội dung thi :</span>
          <strong class="confirm-info-val">{{ examContent }}</strong>
        </div>
        <div v-if="isPractice" class="confirm-info-item practice-cam">
          <span class="confirm-info-label">Camera :</span>
          <el-switch v-model="practiceCamera" active-text="Bật" inactive-text="Tắt" />
        </div>
      </div>

      <div class="confirm-actions">
        <button type="button" class="btn-confirm-back" @click="goBack">
          Quay lại
        </button>
        <button
          v-if="routeHasRoom || isPractice"
          type="button"
          class="btn-confirm-start"
          :disabled="loading || !!startBlock"
          @click="start"
        >
          {{ isPractice ? 'Bắt đầu thi thử' : (paper.attempt?.status === 'in_progress' ? 'Tiếp tục làm bài' : 'Bắt đầu làm bài') }}
        </button>
      </div>

      <div class="exam-warn">
        <p v-if="isPractice" class="exam-rule">Đây là bài thi thử. Điểm không được lưu.</p>
        <p v-if="isPractice && practiceCamera" class="exam-rule">Camera bật: chỉ một người ngồi trước máy. Không chuyển tab, không thu nhỏ cửa sổ và không chụp màn hình.</p>
        <template v-if="!isPractice">
          <p v-if="!routeHasRoom" class="exam-rule">Học viên vào thi bằng link phòng thi.</p>
          <p v-else-if="startBlock" class="exam-rule">{{ startBlock }}</p>
          <p v-if="requireCamera" class="exam-rule">Bài thi bật camera. Chỉ một người ngồi trước máy. Không chuyển tab, không thu nhỏ cửa sổ và không chụp màn hình.</p>
          <p v-else class="exam-rule">Không chuyển tab, không thu nhỏ cửa sổ và không chụp màn hình.</p>
        </template>
      </div>
    </section>

    <section
      v-else
      class="testing-container"
      :class="{ 'is-locked': examLocked }"
      @copy.prevent
      @cut.prevent
      @contextmenu.prevent
      @dragstart.prevent
      @click.capture="blockExternalNav"
    >
      <header class="exam-top">
        <div class="exam-top-meta">
          <span>Question: {{ sectionQuestionIndex }}</span>
          <span>Section: {{ activeSection?.name || current?.section_name }}</span>
        </div>
        <div class="exam-top-actions">
          <div class="exam-clock">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#22c55e" d="M7 2h10v2.2c0 .4-.2.8-.5 1.1L13.2 9l3.3 3.7c.3.3.5.7.5 1.1V20c0 1.1-.9 2-2 2H9c-1.1 0-2-.9-2-2v-6.2c0-.4.2-.8.5-1.1L10.8 9 7.5 5.3c-.3-.3-.5-.7-.5-1.1V2zm2 2v.6L12 8.2 15 4.6V4H9zm.4 10.2L12 11.4l2.6 2.8V18h-5.2v-3.8z" />
            </svg>
            <div>
              <small>Time Remaining</small>
              <strong :class="{ danger: remaining <= 300 }">{{ clock }}</strong>
            </div>
          </div>
          <button v-if="isPractice" type="button" class="btn-end-practice" @click="submit(true)">
            Kết thúc thi thử
          </button>
          <button type="button" class="btn-finish" :disabled="finishingSection" @click="askFinishSection">
            {{ isLastSection ? 'Submit' : 'Finish Section' }}
          </button>
        </div>
      </header>

      <div class="exam-banner">
        <span>Test : {{ paper.exam.name }}</span>
        <span>Candidate : {{ paper.student.name }}</span>
      </div>

      <nav class="exam-sections">
        <el-tooltip
          v-for="(section, index) in sections"
          :key="section.name"
          placement="bottom"
          :show-after="200"
          :disabled="index <= minSectionIndex"
          :append-to="wrapperRef || 'body'"
        >
          <template #content>Hoàn thành phần hiện tại mới được chuyển sang phần tiếp theo</template>
          <span class="exam-tab-wrap">
            <button
              type="button"
              class="exam-tab"
              :class="{ active: index === activeSectionIndex, done: index < minSectionIndex }"
              :disabled="index !== minSectionIndex"
              @click="openSection(section)"
            >
              <span>{{ section.name }}</span>
              <i class="tab-mark" :class="tabMark(section, index)" :style="tabMarkStyle(section, index)" />
            </button>
          </span>
        </el-tooltip>
      </nav>

      <div
        v-if="requireCamera"
        class="proctor-preview"
        :class="{ 'is-collapsed': proctorCollapsed, 'is-warn': faceStatus !== 'Đang theo dõi' && faceStatus !== 'Đang bật camera' }"
        :style="proctorStyle"
        @pointerdown="onProctorPointerDown"
        @pointermove="onProctorPointerMove"
        @pointerup="onProctorPointerUp"
        @pointercancel="onProctorPointerUp"
      >
        <video ref="proctorVideo" autoplay muted playsinline></video>
        <button type="button" class="proctor-toggle" @pointerdown.stop @click.stop.prevent="proctorCollapsed = !proctorCollapsed">
          {{ proctorCollapsed ? 'Mở camera' : 'Thu gọn' }}
        </button>
        <span v-if="!proctorCollapsed">{{ faceStatus }}</span>
      </div>

      <div v-if="current" class="exam-body">
        <aside class="exam-side">
          <h2>Danh sách câu</h2>
          <div class="q-sections">
            <section
              v-for="(section, index) in sections"
              :key="section.name"
              class="q-section"
              :class="{ on: index === minSectionIndex, done: index < minSectionIndex, locked: index > minSectionIndex }"
            >
              <h3>{{ section.name }}</h3>
              <div class="q-nav">
                <template v-for="group in navGroupsOf(section.questions)" :key="group.key">
                  <div v-if="group.cluster" class="q-cluster">
                    <span class="q-cluster-label">問題</span>
                    <div class="q-cluster-nums">
                      <button
                        v-for="item in group.items"
                        :key="item.id"
                        type="button"
                        class="q-num is-cluster"
                        :class="{ on: item.id === currentId, filled: answered(item), marked: flags[item.id] }"
                        :disabled="index !== minSectionIndex"
                        :title="index === minSectionIndex ? '' : 'Hoàn thành phần hiện tại mới được chuyển sang phần tiếp theo'"
                        @click="selectQuestion(item.id)"
                      >
                        {{ sectionQuestionNo(section, item) }}
                        <i v-if="flags[item.id]" class="q-corner" />
                      </button>
                    </div>
                  </div>
                  <button
                    v-else
                    type="button"
                    class="q-num"
                    :class="{ on: group.items[0].id === currentId, filled: answered(group.items[0]), marked: flags[group.items[0].id] }"
                    :disabled="index !== minSectionIndex"
                    :title="index === minSectionIndex ? '' : 'Hoàn thành phần hiện tại mới được chuyển sang phần tiếp theo'"
                    @click="selectQuestion(group.items[0].id)"
                  >
                    {{ sectionQuestionNo(section, group.items[0]) }}
                    <i v-if="flags[group.items[0].id]" class="q-corner" />
                  </button>
                </template>
              </div>
            </section>
          </div>
        </aside>

        <div ref="examMainRef" class="exam-main" :class="{ 'is-mondai': isMondai(current) }" @click.capture="onPreviewImage">
          <div class="q-panel">
            <div v-if="!isMondai(current) && plainText(current.objective_name)" class="q-objective html exam-html" v-html="examHtml(current.objective_name)"></div>
            <div v-if="!isMondai(current) && hasObjectiveHint(current)" class="objective-hint" :class="{ 'is-open': hintOpen }">
              <button type="button" class="objective-hint-toggle" :aria-expanded="hintOpen" @click="hintOpen = !hintOpen">
                <span>Gợi ý làm bài</span>
                <span class="objective-hint-action">{{ hintOpen ? 'Ẩn' : 'Hiện' }}</span>
              </button>
              <div v-if="hintOpen" class="objective-hint-body">
                <div v-if="objectiveHintHtml(current)" class="html exam-html" v-html="examHtml(current.objective_hint_html)" />
                <audio v-if="current.objective_hint_audio_url" :src="current.objective_hint_audio_url" controls preload="metadata"></audio>
              </div>
            </div>

            <div v-if="isMondai(current)" class="mondai">
              <div class="mondai-pin">
              <header v-if="plainText(current.objective_name)" class="mondai-head">
                <span class="mondai-badge">問題</span>
                <div class="mondai-head-copy">
                  <strong class="html exam-html" v-html="examHtml(current.objective_name)"></strong>
                  <small>{{ mondaiQuestions.length }} câu</small>
                </div>
              </header>
              <div v-if="hasObjectiveHint(current)" class="objective-hint" :class="{ 'is-open': hintOpen }">
                <button type="button" class="objective-hint-toggle" :aria-expanded="hintOpen" @click="hintOpen = !hintOpen">
                  <span>Gợi ý làm bài</span>
                  <span class="objective-hint-action">{{ hintOpen ? 'Ẩn' : 'Hiện' }}</span>
                </button>
                <div v-if="hintOpen" class="objective-hint-body">
                  <div v-if="objectiveHintHtml(current)" class="html exam-html" v-html="examHtml(current.objective_hint_html)" />
                  <audio v-if="current.objective_hint_audio_url" :src="current.objective_hint_audio_url" controls preload="metadata"></audio>
                </div>
              </div>
              <div v-if="hasPrompt(current.prompt_html)" class="html exam-html mondai-passage" v-html="examHtml(current.prompt_html)" />
              <span v-if="current.prompt_image_url" class="q-zoom-note">Bấm vào hình để xem</span>
              <img v-if="current.prompt_image_url" class="q-image" :src="current.prompt_image_url" alt="" title="Bấm vào hình để xem" />
              <div v-if="promptAudioSrc" :key="'prompt-' + mondaiKey(current)" class="player">
                <audio
                  ref="audioRef"
                  :src="promptAudioSrc"
                  preload="metadata"
                  controlsList="nodownload"
                  disableRemotePlayback
                  @loadedmetadata="onAudioMeta"
                  @durationchange="onAudioMeta"
                  @timeupdate="onAudioTime"
                  @play="audioPlaying = true"
                  @pause="audioPlaying = false"
                  @ended="audioPlaying = false"
                  @contextmenu.prevent
                  @dragstart.prevent
                />
                <button type="button" class="play-btn" :disabled="audioSpent && !audioPlaying" @click="toggleAudio">
                  <svg v-if="!audioPlaying" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path fill="#fff" d="M8 5.5v13l11-6.5z" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path fill="#fff" d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" />
                  </svg>
                </button>
                <div class="track">
                  <i class="track-fill" :style="{ width: audioPercent + '%' }" />
                  <span>{{ audioLabel }}</span>
                </div>
                <span v-if="replayLimit != null" class="replay-left">{{ playsUsed }}/{{ replayLimit }}</span>
              </div>
              </div>
              <div class="mondai-scroll">
              <div v-if="mondaiSlide && mondaiQuestions.length > 1" class="mondai-slide-nav">
                <button type="button" class="mondai-arrow" :disabled="mondaiIndex <= 0" aria-label="Câu trước" @click="slideMondai(-1)">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z" /></svg>
                </button>
                <span>{{ mondaiIndex + 1 }}/{{ mondaiQuestions.length }}</span>
                <button type="button" class="mondai-arrow" :disabled="mondaiIndex >= mondaiQuestions.length - 1" aria-label="Câu sau" @click="slideMondai(1)">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m8.6 5.4 1.4-1.4 8 8-8 8-1.4-1.4L15.2 12z" /></svg>
                </button>
              </div>
              <div class="mondai-viewport">
                <article
                  v-for="(item, index) in mondaiQuestions"
                  :key="item.id"
                  class="mondai-ask"
                  :data-ask-id="item.id"
                  :class="{ on: !mondaiSlide || index === mondaiIndex, before: mondaiSlide && index < mondaiIndex, after: mondaiSlide && index > mondaiIndex }"
                  :aria-hidden="mondaiSlide && index !== mondaiIndex"
                >
                  <div class="mondai-ask-head">
                    <span class="mondai-no">{{ item.cluster_no || mondaiNo(item) }}</span>
                    <strong>問{{ item.cluster_no || mondaiNo(item) }}</strong>
                    <button type="button" class="bookmark inline" :class="{ on: flags[item.id] }" @click.stop="toggleFlag(item.id)">
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                        <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-3.8L5 21V4.5a1 1 0 0 1 1-1z" />
                      </svg>
                    </button>
                  </div>
                  <div class="html exam-html mondai-ask-text" v-html="examHtml(item.content)" />
                  <span v-if="item.image_url" class="q-zoom-note">Bấm vào hình để xem</span>
                  <img v-if="item.image_url" class="q-image" :src="item.image_url" alt="" title="Bấm vào hình để xem" />
                  <section class="answer-box">
                    <h3>Câu trả lời</h3>
                    <el-input
                      v-if="item.question_type === 'Tự luận'"
                      v-model="texts[item.id]"
                      class="essay"
                      type="textarea"
                      :rows="4"
                      placeholder="Nhập đáp án"
                    />
                    <div v-else class="answer-grid">
                      <label
                        v-for="(option, optionIndex) in item.options"
                        :key="option.id"
                        class="answer-cell"
                        :class="{ on: optionChosen(item, option.id) }"
                      >
                        <input
                          v-if="item.question_type === 'Trắc nghiệm chọn nhiều'"
                          v-model="picks[item.id]"
                          type="checkbox"
                          :value="option.id"
                        />
                        <input
                          v-else
                          v-model="single[item.id]"
                          type="radio"
                          :name="'q-' + item.id"
                          :value="option.id"
                        />
                        <div class="answer-copy">
                          <b>{{ letter(optionIndex) }}.</b>
                          <div class="exam-html" v-html="examHtml(option.content)" />
                          <span v-if="option.image_url" class="q-zoom-note">Bấm vào hình để xem</span>
                          <img v-if="option.image_url" class="q-option-image" :src="option.image_url" alt="" title="Bấm vào hình để xem" />
                        </div>
                      </label>
                    </div>
                  </section>
                </article>
              </div>
              </div>
            </div>

            <template v-else>
              <button type="button" class="bookmark" :class="{ on: flags[current.id] }" @click="toggleFlag(current.id)">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-3.8L5 21V4.5a1 1 0 0 1 1-1z" />
                </svg>
              </button>
              <div class="q-stem">
                <span class="q-no">{{ sectionQuestionIndex }}.</span>
                <div class="html exam-html" v-html="examHtml(current.content)" />
              </div>
              <span v-if="current.image_url" class="q-zoom-note">Bấm vào hình để xem</span>
              <img v-if="current.image_url" class="q-image" :src="current.image_url" alt="" title="Bấm vào hình để xem" />
              <div v-if="current.audio_url" :key="current.id" class="player">
                <audio
                  ref="audioRef"
                  :src="current.audio_url"
                  preload="metadata"
                  controlsList="nodownload"
                  disableRemotePlayback
                  @loadedmetadata="onAudioMeta"
                  @durationchange="onAudioMeta"
                  @timeupdate="onAudioTime"
                  @play="audioPlaying = true"
                  @pause="audioPlaying = false"
                  @ended="audioPlaying = false"
                  @contextmenu.prevent
                  @dragstart.prevent
                />
                <button type="button" class="play-btn" :disabled="audioSpent && !audioPlaying" @click="toggleAudio">
                  <svg v-if="!audioPlaying" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path fill="#fff" d="M8 5.5v13l11-6.5z" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path fill="#fff" d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" />
                  </svg>
                </button>
                <div class="track">
                  <i class="track-fill" :style="{ width: audioPercent + '%' }" />
                  <span>{{ audioLabel }}</span>
                </div>
                <span v-if="replayLimit != null" class="replay-left">{{ playsUsed }}/{{ replayLimit }}</span>
              </div>
            </template>
          </div>

          <section v-if="!isMondai(current)" class="answer-box" :key="current.id">
            <h3>Câu trả lời</h3>
            <el-input
              v-if="current.question_type === 'Tự luận'"
              v-model="texts[current.id]"
              class="essay"
              type="textarea"
              :rows="4"
              placeholder="Nhập đáp án"
            />
            <div v-else class="answer-grid">
              <label
                v-for="(option, index) in current.options"
                :key="option.id"
                class="answer-cell"
                :class="{ on: optionChosen(current, option.id) }"
              >
                <input
                  v-if="current.question_type === 'Trắc nghiệm chọn nhiều'"
                  v-model="picks[current.id]"
                  type="checkbox"
                  :value="option.id"
                />
                <input
                  v-else
                  v-model="single[current.id]"
                  type="radio"
                  :name="'q-' + current.id"
                  :value="option.id"
                />
                <div class="answer-copy">
                  <b>{{ letter(index) }}.</b>
                  <div class="exam-html" v-html="examHtml(option.content)" />
                  <span v-if="option.image_url" class="q-zoom-note">Bấm vào hình để xem</span>
                  <img v-if="option.image_url" class="q-option-image" :src="option.image_url" alt="" title="Bấm vào hình để xem" />
                </div>
              </label>
            </div>
          </section>

          <div class="exam-nav">
            <button type="button" class="btn-back" :disabled="atSectionStart" @click="move(-1)">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z" /></svg>
              Back
            </button>
            <button v-if="atSectionEnd" type="button" class="btn-next" :class="{ 'btn-submit': isLastSection }" :disabled="submitting || finishingSection" @click="askFinishSection">
              {{ isLastSection ? 'Submit' : 'Finish Section' }}
            </button>
            <button v-else type="button" class="btn-next" @click="move(1)">
              Next
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m8.6 5.4 1.4-1.4 8 8-8 8-1.4-1.4L15.2 12z" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>

    <div ref="shotShieldRef" class="shot-shield" aria-hidden="true">
      <div class="exam-lock-card" data-shot-card>
        <p class="exam-lock-count" data-shot-count></p>
        <h2 data-shot-title>Đã chặn chụp màn hình</h2>
        <p data-shot-message>Đã chặn thao tác chụp màn hình. Nội dung đề thi đã được che.</p>
        <div class="exam-lock-actions">
          <el-button v-if="isPractice" size="large" @click="submit(true)">Kết thúc thi thử</el-button>
          <el-button type="primary" size="large" @click="resumeExam">Quay lại làm bài</el-button>
        </div>
      </div>
    </div>

    <div v-if="entered && sectionConfirmOpen" class="exam-lock">
      <div class="exam-lock-card">
        <h2>Finish Section</h2>
        <p>Bạn có muốn finish section này không?</p>
        <div class="exam-lock-actions">
          <el-button size="large" :disabled="finishingSection" @click="sectionConfirmOpen = false">Làm tiếp</el-button>
          <el-button type="primary" size="large" :loading="finishingSection" @click="finishSection">Finish</el-button>
        </div>
      </div>
    </div>

    <div v-if="entered && submitConfirmOpen" class="exam-lock">
      <div class="exam-lock-card">
        <h2>Nộp bài</h2>
        <p>Nộp bài và kết thúc thời gian làm bài?</p>
        <div class="exam-lock-actions">
          <el-button size="large" :disabled="submitting" @click="submitConfirmOpen = false">Làm tiếp</el-button>
          <el-button type="primary" size="large" :loading="submitting" @click="submit(true)">Nộp ngay</el-button>
        </div>
      </div>
    </div>

    <el-image-viewer
      v-if="viewerUrls.length"
      :url-list="viewerUrls"
      :initial-index="viewerIndex"
      :z-index="5000"
      :teleported="false"
      hide-on-click-modal
      @close="closeImageViewer"
    />

    <div v-if="entered && examLocked" class="exam-lock">
      <div class="exam-lock-card">
        <p class="exam-lock-count">Lần vi phạm: {{ violationCount }}</p>
        <h2>{{ lockTitle }}</h2>
        <p>{{ lockMessages[lockReason] || lockMessages.tab }}</p>
        <p class="exam-lock-time">Thời gian vẫn đang chạy: {{ clock }}</p>
        <div class="exam-lock-actions">
          <el-button v-if="isPractice" size="large" @click="submit(true)">Kết thúc thi thử</el-button>
          <el-button type="primary" size="large" @click="resumeExam">Quay lại làm bài</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onUpdated, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { JpExamService, apiMessage, examClientKey, examClientTab } from '../../services/JpExamService';
import { getApiBaseUrl } from '../../services/apiBase';
import { useExamGuard } from '../../services/examSessionGuard';
import { JFT_SCALE_MARKS, JFT_SCALE_MAX, JFT_SCALE_MIN, jftLevelFromScore, jftScalePercent, levelLabel, plainText } from '../../constants/jpExam';
import { judgeExamResult } from '../../components/jp-exam/passGroups';
import { prepareExamHtml } from '../../utils/examHtml';

const props = defineProps({
  practiceExamId: { type: [Number, String], default: null },
});
const emit = defineEmits(['close']);
const route = useRoute();
const router = useRouter();
const isPractice = computed(() => props.practiceExamId != null && props.practiceExamId !== '');
const practiceCamera = ref(false);
const loading = ref(false);
const examMainRef = ref(null);
const mondaiSlideQuery = window.matchMedia('(max-width: 860px)');
const mondaiSlide = ref(mondaiSlideQuery.matches);
const syncMondaiSlide = () => { mondaiSlide.value = mondaiSlideQuery.matches; };
mondaiSlideQuery.addEventListener('change', syncMondaiSlide);
const viewerUrls = ref([]);
const viewerIndex = ref(0);
const paper = ref(null);
const entered = ref(false);
const seatLost = ref(false);
let clientEpoch = 0;
let presenceTimer = null;
const currentId = ref(null);
const remaining = ref(0);
const gateTick = ref(0);
const examLevelLabel = (level) => {
  const raw = String(level || '').trim();
  if (!raw || raw === '-') return '-';
  if (/^\d+$/.test(raw) || /^số\s/i.test(raw) || /^cấp\s*độ\s*\d+$/i.test(raw)) return levelLabel(raw);
  return `cấp độ ${raw}`;
};

const candidateCode = computed(() => paper.value?.student?.code || '—');
const candidateName = computed(() => paper.value?.student?.name || '—');
const candidateGender = computed(() => {
  const g = paper.value?.student?.gender;
  if (!g && g !== 0) return '—';
  const str = String(g).trim().toLowerCase();
  if (g === 1 || str === '1' || str === 'nam' || str === 'm' || str === 'male') return 'Nam';
  if (g === 0 || str === '0' || str === 'nữ' || str === 'nu' || str === 'f' || str === 'female') return 'Nữ';
  return String(g);
});
const candidateDob = computed(() => {
  const value = String(paper.value?.student?.dob || '').trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return value || '—';
});

const formatDuration = (mins) => {
  const num = Number(mins) || 0;
  if (num <= 0) return '—';
  const hours = Math.floor(num / 60);
  const m = num % 60;
  if (hours > 0 && m > 0) return `${hours} Tiếng ${m} phút`;
  if (hours > 0) return `${hours} Tiếng`;
  return `${num} phút`;
};

const cachedSession = computed(() => {
  const token = route.params.token;
  if (!token) return null;
  try {
    return JSON.parse(sessionStorage.getItem(`session_meta_${token}`) || 'null');
  } catch {
    return null;
  }
});

const formattedDuration = computed(() => formatDuration(paper.value?.exam?.duration_minutes || cachedSession.value?.duration_minutes));

const examTimeRange = computed(() => {
  const time = String(paper.value?.starts_time || '').trim().slice(0, 5);
  const minutes = Number(paper.value?.exam?.duration_minutes || cachedSession.value?.duration_minutes) || 0;
  if (!/^\d{2}:\d{2}$/.test(time) || minutes <= 0) return '';
  const [hour, minute] = time.split(':').map(Number);
  const total = hour * 60 + minute + minutes;
  const pad = (n) => String(n).padStart(2, '0');
  return `${time} – ${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
});

const examStartDate = computed(() => {
  const value = String(paper.value?.starts_on || '').trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  if (value && /^\d{2}\/\d{2}\/\d{4}$/.test(value)) return value;
  const raw = paper.value?.session_starts_at || paper.value?.attempt?.opens_at || cachedSession.value?.starts_at;
  if (!raw) return value || '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return value || String(raw).split(' ')[0] || '—';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
});

const examWhenLabel = computed(() => {
  const date = examStartDate.value;
  const range = examTimeRange.value;
  if (date && date !== '—' && range) return `${date}, ${range}`;
  return range || date;
});

const examTypeName = computed(() => {
  return (
    paper.value?.exam?.type_name ||
    paper.value?.exam_type_name ||
    paper.value?.session?.exam_type_name ||
    cachedSession.value?.exam_type_name ||
    '—'
  );
});

const examLevel = computed(() => {
  const raw = String(
    paper.value?.exam?.level ||
    paper.value?.session_level ||
    paper.value?.session?.level ||
    paper.value?.level ||
    cachedSession.value?.level ||
    ''
  ).trim();
  if (!raw || raw === '-') return '—';
  if (/^N\d$/i.test(raw)) return raw.toUpperCase();
  if (/^\d+$/.test(raw) || /^số\s/i.test(raw) || /^cấp\s*độ\s*\d+$/i.test(raw)) return levelLabel(raw);
  return levelLabel(raw) || raw;
});

const examContent = computed(() => {
  return paper.value?.session_name || paper.value?.exam?.type_name || cachedSession.value?.name || paper.value?.exam?.name || '—';
});

const goBack = () => {
  if (isPractice.value) {
    clearPracticeProgress();
    emit('close');
    return;
  }
  if (window.history.length > 1) {
    router.back();
    return;
  }
  const sessionCode = paper.value?.session_code;
  if (sessionCode) {
    router.push(`/jp-exam-join/${sessionCode}`);
    return;
  }
  router.push('/jp-exam-sessions');
};
let serverAnchor = 0;
let perfAnchor = 0;
const syncServerClock = (iso) => {
  const parsed = new Date(iso || '').getTime();
  if (!Number.isFinite(parsed)) return;
  serverAnchor = parsed;
  perfAnchor = performance.now();
};
const serverNowMs = () => (serverAnchor ? serverAnchor + (performance.now() - perfAnchor) : Date.now());
const picks = reactive({});
const single = reactive({});
const texts = reactive({});
const flags = reactive({});
const submitting = ref(false);
const audioRef = ref(null);
const audioTime = ref(0);
const audioDuration = ref(0);
const audioPlaying = ref(false);
const audioPlays = reactive({});
let timer = null;

const done = computed(() => paper.value?.attempt?.status === 'submitted');
const formatScore = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  const rounded = Math.round(num * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
};
const earnedScore = computed(() => Number(paper.value?.attempt?.score) || 0);
const totalScore = computed(() => Number(paper.value?.attempt?.max_score) || 0);
const scorePercent = computed(() => {
  if (!totalScore.value) return 0;
  return Math.min(100, Math.max(0, (earnedScore.value / totalScore.value) * 100));
});
const bubbleStyle = computed(() => {
  const place = isJftExam.value
    ? jftScalePercent(earnedScore.value)
    : Math.min(100, Math.max(0, scorePercent.value));
  return { left: `${place}%`, transform: 'translateX(-50%)' };
});
const passScore = computed(() => {
  const raw = paper.value?.exam?.pass_score;
  if (raw == null || raw === '') return null;
  const configured = Number(raw);
  return Number.isFinite(configured) ? configured : null;
});
const verdict = computed(() => {
  if (!done.value) return { judged: false, passed: null, fails: [] };
  const exam = paper.value?.exam || {};
  const review = paper.value?.review || {};
  const earnedById = new Map();
  const earnedByName = new Map();
  for (const item of paper.value?.questions || []) {
    const awarded = Number(review[item.id]?.awarded ?? review[String(item.id)]?.awarded) || 0;
    const id = Number(item.section_id);
    if (id) earnedById.set(id, (earnedById.get(id) || 0) + awarded);
    const name = item.section_name || '';
    if (name) earnedByName.set(name, (earnedByName.get(name) || 0) + awarded);
  }
  const sections = (exam.sections || []).map((section) => {
    const id = Number(section.id);
    const earned = earnedById.has(id)
      ? earnedById.get(id)
      : (earnedByName.has(section.name) ? earnedByName.get(section.name) : null);
    return {
      id,
      name: section.name,
      pass_score: section.pass_score,
      earned,
    };
  }).filter((section) => section.earned != null);
  return judgeExamResult({
    total: earnedScore.value,
    passScore: passScore.value,
    sections,
    passGroups: exam.pass_groups || exam.fail_groups || [],
  });
});
const isJftExam = computed(() => /jft/i.test(examTypeName.value || ''));
const resultLevel = computed(() => {
  if (!isJftExam.value || !done.value) return '';
  return jftLevelFromScore(earnedScore.value) || 'Chưa đạt A1';
});
const showResultWho = computed(() => candidateName.value && candidateName.value !== '—');
const resultCongrats = computed(() => {
  const examName = examContent.value && examContent.value !== '—' ? examContent.value : '';
  const level = examLevel.value && examLevel.value !== '—' ? examLevel.value : '';
  const target = [examName, level ? `trình độ ${level}` : ''].filter(Boolean).join(', ');
  return target
    ? `Chúc mừng bạn đã hoàn thành bài thi của kỳ thi ${target}.`
    : 'Chúc mừng bạn đã hoàn thành bài thi.';
});
const resultWorkTime = computed(() => {
  const total = Number(paper.value?.exam?.duration_minutes || cachedSession.value?.duration_minutes);
  if (!Number.isFinite(total) || total <= 0) return '';
  const parse = (value) => {
    if (!value) return NaN;
    return new Date(String(value).replace(' ', 'T')).getTime();
  };
  const start = parse(paper.value?.attempt?.started_at);
  const end = parse(paper.value?.attempt?.submitted_at);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return '';
  let used = Math.min(total, Math.max(1, Math.ceil((end - start) / 60000)));
  if (end === start) used = 0;
  return { used, total };
});
const passPercent = computed(() => {
  if (passScore.value == null || !totalScore.value) return 0;
  return Math.min(100, Math.max(0, (passScore.value / totalScore.value) * 100));
});
const resultSections = computed(() => {
  const groups = [];
  const map = new Map();
  for (const item of paper.value?.questions || []) {
    const name = item.section_name || 'Phần thi';
    if (!map.has(name)) {
      const row = { name, earned: 0, max: 0 };
      map.set(name, row);
      groups.push(row);
    }
    const row = map.get(name);
    row.max += Number(item.score) || 0;
    row.earned += Number(paper.value?.review?.[item.id]?.awarded) || 0;
  }
  return groups.map((row) => ({
    ...row,
    percent: row.max > 0 ? Math.min(100, Math.round((row.earned / row.max) * 100)) : 0,
  }));
});
const questionCount = computed(() => Number(paper.value?.question_count ?? paper.value?.questions?.length ?? 0));
const requireCamera = computed(() => (isPractice.value ? practiceCamera.value : paper.value?.require_camera !== false));
const routeHasRoom = computed(() => !!route.params.token);
const startBlock = computed(() => {
  gateTick.value;
  const attempt = paper.value?.attempt;
  if (!attempt?.opens_at || !attempt?.closes_at || attempt.status === 'in_progress' || attempt.status === 'submitted') return '';
  const now = serverNowMs();
  if (now < new Date(attempt.opens_at).getTime()) return 'Chưa đến giờ thi.';
  if (now >= new Date(attempt.closes_at).getTime()) return 'Ca thi đã kết thúc.';
  return '';
});
const closeResult = () => {
  document.exitFullscreen?.().catch(() => {});
  if (isPractice.value) {
    clearPracticeProgress();
    emit('close');
    return;
  }
  if (window.history.length > 1) router.back();
  else router.push('/');
};
const guard = useExamGuard(() => entered.value && !done.value);
const {
  wrapperRef, shotShieldRef, examLocked, submitConfirmOpen, lockReason, lockTitle, lockMessages,
  violationCount, proctorVideo, faceStatus, proctorCollapsed, proctorStyle,
  onProctorPointerDown, onProctorPointerMove, onProctorPointerUp, blockExternalNav,
  requestExamFullscreen, startProctor, warmupProctor, stopExamGuard, startExamGuard, lockExamAudio, resumeExam, cameraErrorMessage,
} = guard;

const currentIndex = computed(() => (paper.value?.questions || []).findIndex((item) => item.id === currentId.value));
const current = computed(() => paper.value?.questions?.[currentIndex.value] || null);
const sections = computed(() => {
  const list = [];
  const map = new Map();
  for (const item of paper.value?.questions || []) {
    const name = item.section_name || 'Phần thi';
    if (!map.has(name)) {
      const section = { name, questions: [] };
      map.set(name, section);
      list.push(section);
    }
    map.get(name).questions.push(item);
  }
  return list;
});
const activeSectionIndex = computed(() => {
  const index = sections.value.findIndex((section) => section.questions.some((item) => item.id === currentId.value));
  return index < 0 ? 0 : index;
});
const activeSection = computed(() => sections.value[activeSectionIndex.value] || null);
const sectionQuestions = computed(() => activeSection.value?.questions || []);
const sectionQuestionIndex = computed(() => {
  const index = sectionQuestions.value.findIndex((item) => item.id === currentId.value);
  return index < 0 ? 1 : index + 1;
});
const hasPrompt = (html) => !!plainText(html) || /<(img|audio|video)\b/i.test(String(html || ''));
const mondaiKey = (item) => item?.cluster_id || item?.prompt_html || item?.id;
const isMondai = (item) => !!item && (Number(item.cluster_size) > 1 || !!item.cluster_id || !!item.prompt_html);
const mondaiQuestions = computed(() => {
  const item = current.value;
  if (!item || !isMondai(item)) return [];
  const all = paper.value?.questions || [];
  if (item.cluster_id) return all.filter((row) => row.cluster_id === item.cluster_id);
  return all.filter((row) => row.section_name === item.section_name && row.prompt_html === item.prompt_html);
});
const mondaiNo = (item) => {
  const index = mondaiQuestions.value.findIndex((row) => row.id === item.id);
  return index < 0 ? 1 : index + 1;
};
const mondaiIndex = computed(() => {
  const index = mondaiQuestions.value.findIndex((row) => row.id === current.value?.id);
  return index < 0 ? 0 : index;
});
const slideMondai = (step) => {
  const next = mondaiQuestions.value[mondaiIndex.value + step];
  if (next) selectQuestion(next.id);
};
const sectionQuestionNo = (section, item) => {
  const index = (section?.questions || []).findIndex((row) => row.id === item.id);
  return index < 0 ? 0 : index + 1;
};
const navGroupsOf = (questions) => {
  const groups = [];
  for (const item of questions || []) {
    const last = groups[groups.length - 1];
    if (isMondai(item) && last?.cluster && last.key === mondaiKey(item)) {
      last.items.push(item);
    } else if (isMondai(item)) {
      groups.push({ cluster: true, key: mondaiKey(item), items: [item] });
    } else {
      groups.push({ cluster: false, key: item.id, items: [item] });
    }
  }
  return groups;
};
const promptAudioSrc = computed(() => {
  const item = current.value;
  if (!item || !isMondai(item)) return '';
  if (item.prompt_audio_url) return item.prompt_audio_url;
  const shared = item.audio_url;
  if (shared && mondaiQuestions.value.length > 1 && mondaiQuestions.value.every((row) => row.audio_url === shared)) {
    return shared;
  }
  return '';
});
const audioPlayId = computed(() => {
  if (isMondai(current.value) && promptAudioSrc.value) return mondaiQuestions.value[0]?.id || current.value.id;
  return current.value?.id;
});
const isLastSection = computed(() => activeSectionIndex.value >= sections.value.length - 1);
const minSectionIndex = ref(0);
const atSectionStart = computed(() => {
  const questions = activeSection.value?.questions || [];
  return !questions.length || questions[0]?.id === currentId.value;
});
const atSectionEnd = computed(() => {
  const questions = activeSection.value?.questions || [];
  return !questions.length || questions[questions.length - 1]?.id === currentId.value;
});
const sectionLockKey = () => `jp-section-lock-${isPractice.value ? props.practiceExamId : (route.params.token || route.params.id)}`;
const questionSectionIndex = (id) => sections.value.findIndex((section) => section.questions.some((item) => item.id === id));
const audioPercent = computed(() => {
  if (!audioDuration.value) return 0;
  return Math.min(100, (audioTime.value / audioDuration.value) * 100);
});
const audioLabel = computed(() => formatAudio(audioTime.value > 0 ? audioTime.value : audioDuration.value));
const replayLimitOf = (item) => {
  if (item?.audio_replay_limit == null || item?.audio_replay_limit === '') return null;
  const limit = Number(item.audio_replay_limit);
  return Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : null;
};
const replayLimit = computed(() => {
  const item = current.value;
  if (isMondai(item) && promptAudioSrc.value) {
    return replayLimitOf({ audio_replay_limit: item.prompt_audio_replay_limit ?? item.audio_replay_limit });
  }
  return replayLimitOf(item);
});
const playsUsed = computed(() => Number(audioPlays[audioPlayId.value] || 0));
const audioSpent = computed(() => {
  if (replayLimit.value == null || playsUsed.value < replayLimit.value || audioPlaying.value) return false;
  const midPlay = audioTime.value > 0.3 && audioDuration.value > 0 && audioTime.value < audioDuration.value - 0.2;
  return !midPlay;
});
const clock = computed(() => {
  const value = Math.max(remaining.value, 0);
  const hour = Math.floor(value / 3600);
  const minute = Math.floor((value % 3600) / 60);
  const second = value % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${hour} : ${pad(minute)} : ${pad(second)}`;
});

const letter = (index) => String.fromCharCode(65 + index);
const closeImageViewer = () => {
  viewerUrls.value = [];
  viewerIndex.value = 0;
};
const onPreviewImage = (event) => {
  const note = event.target?.closest?.('.q-zoom-note');
  const img = note?.nextElementSibling?.tagName === 'IMG'
    ? note.nextElementSibling
    : event.target?.closest?.('img');
  if (!img || !examMainRef.value?.contains(img)) return;
  const src = img.currentSrc || img.src;
  if (!src) return;
  event.preventDefault();
  event.stopPropagation();
  const urls = [...new Set(
    [...examMainRef.value.querySelectorAll('img')].map((node) => node.currentSrc || node.src).filter(Boolean),
  )];
  viewerUrls.value = urls.length ? urls : [src];
  viewerIndex.value = Math.max(0, viewerUrls.value.indexOf(src));
};
const imageSrc = (img) => {
  const src = String(img.getAttribute('src') || '').trim();
  if (!src || src === window.location.href) return '';
  return src;
};
const dropZoomNote = (img) => {
  const note = img.previousElementSibling;
  if (note?.classList?.contains('q-zoom-note')) note.remove();
};
const markExamImages = () => {
  const root = examMainRef.value;
  if (!root) return;
  root.querySelectorAll('.q-zoom-note').forEach((note) => {
    const next = note.nextElementSibling;
    if (!next || next.tagName !== 'IMG' || !imageSrc(next)) note.remove();
  });
  root.querySelectorAll('img').forEach((img) => {
    if (!imageSrc(img)) {
      dropZoomNote(img);
      return;
    }
    img.title = 'Bấm vào hình để xem';
    if (!img.dataset.zoomBound) {
      img.dataset.zoomBound = '1';
      img.addEventListener('error', () => dropZoomNote(img));
    }
    if (img.previousElementSibling?.classList?.contains('q-zoom-note')) return;
    const note = document.createElement('span');
    note.className = 'q-zoom-note';
    note.textContent = 'Bấm vào hình để xem';
    img.before(note);
  });
};
onUpdated(() => { markExamImages(); });
const cacheKey = () => (isPractice.value
  ? `jp-try-${props.practiceExamId}`
  : `jp-take-${route.params.token || route.params.id}`);
const flagKey = () => (isPractice.value
  ? `jp-flags-practice-${props.practiceExamId}`
  : `jp-flags-${route.params.token || route.params.id}`);
const positionKey = () => `jp-take-pos-${route.params.token || route.params.id}`;
const progressStore = () => (isPractice.value ? sessionStorage : localStorage);
const readProgress = (key) => {
  const store = progressStore();
  let raw = null;
  try { raw = store.getItem(key); } catch { raw = null; }
  if (raw || store === sessionStorage) return raw;
  try {
    raw = sessionStorage.getItem(key);
    if (raw) {
      store.setItem(key, raw);
      sessionStorage.removeItem(key);
    }
  } catch { /* giữ bài trên tab hiện tại nếu máy không lưu được */ }
  return raw;
};
const writeProgress = (key, value) => {
  try { progressStore().setItem(key, value); } catch { /* trình duyệt chặn lưu */ }
};
const removeProgress = (key) => {
  try { progressStore().removeItem(key); } catch { /* bỏ qua */ }
  try { sessionStorage.removeItem(key); } catch { /* bỏ qua */ }
};
const clearPracticeProgress = () => {
  sessionStorage.removeItem(`jp-try-${props.practiceExamId}`);
  sessionStorage.removeItem(`jp-section-lock-${props.practiceExamId}`);
  sessionStorage.removeItem(`jp-flags-practice-${props.practiceExamId}`);
};
const wipeAnswers = () => {
  [picks, single, texts, flags, audioPlays].forEach((bag) => {
    Object.keys(bag).forEach((key) => { delete bag[key]; });
  });
};
const formatAudio = (seconds) => {
  const value = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
};
const answered = (item) => (item.question_type === 'Tự luận' ? !!texts[item.id]?.trim() : item.question_type === 'Trắc nghiệm chọn nhiều' ? (picks[item.id] || []).length > 0 : !!single[item.id]);
const sectionRatio = (section) => {
  const total = section.questions.length || 1;
  const doneCount = section.questions.filter((item) => answered(item)).length;
  return doneCount / total;
};
const tabMark = (section, index) => {
  if (index === activeSectionIndex.value) return 'active';
  return sectionRatio(section) > 0 ? 'progress' : 'idle';
};
const tabMarkStyle = (section, index) => (
  index === activeSectionIndex.value || sectionRatio(section) <= 0
    ? undefined
    : { width: `${Math.max(18, Math.round(sectionRatio(section) * 100))}%` }
);
const loadFlags = () => {
  Object.keys(flags).forEach((key) => { delete flags[key]; });
  try {
    Object.assign(flags, JSON.parse(readProgress(flagKey()) || '{}'));
  } catch {
    /* bỏ dấu đã lưu nếu dữ liệu hỏng */
  }
};
const toggleFlag = (id) => {
  if (flags[id]) delete flags[id];
  else flags[id] = true;
  writeProgress(flagKey(), JSON.stringify({ ...flags }));
};
const optionChosen = (item, optionId) => (
  item.question_type === 'Trắc nghiệm chọn nhiều'
    ? (picks[item.id] || []).includes(optionId)
    : single[item.id] === optionId
);
const audioEl = () => (Array.isArray(audioRef.value) ? audioRef.value[0] : audioRef.value);
const onAudioMeta = (event) => {
  const duration = Number(event?.target?.duration ?? audioEl()?.duration);
  if (Number.isFinite(duration)) audioDuration.value = duration;
};
const onAudioTime = () => { audioTime.value = Number(audioEl()?.currentTime) || 0; };
const toggleAudio = () => {
  const audio = audioEl();
  const playId = audioPlayId.value;
  if (!audio || !playId) return;
  if (!audio.paused) {
    audio.pause();
    return;
  }
  const resume = !audio.ended && audio.currentTime > 0.3 && (audioPlays[playId] || 0) > 0;
  const limit = replayLimit.value;
  let counted = false;
  if (!resume && limit != null) {
    if ((audioPlays[playId] || 0) >= limit) return;
    audioPlays[playId] = (audioPlays[playId] || 0) + 1;
    counted = true;
    if (audio.ended) audio.currentTime = 0;
  }
  audio.play().then(() => {
    if (counted) persistAnswers();
  }).catch(() => {
    if (counted) audioPlays[playId] = Math.max(0, (audioPlays[playId] || 1) - 1);
  });
};
const examHtml = (value) => prepareExamHtml(value);
const objectiveHintHtml = (item) => {
  const html = item?.objective_hint_html || '';
  return plainText(html) || /<img\b/i.test(html) ? html : '';
};
const hasObjectiveHint = (item) => !!(objectiveHintHtml(item) || item?.objective_hint_audio_url);
const hintOpen = ref(true);
watch(
  () => current.value?.objective_id ?? current.value?.objective_name ?? '',
  () => { hintOpen.value = true; },
);
const answerKey = (value) => plainText(value).normalize('NFKC').toLowerCase();
const practiceOption = (option) => ({
  id: option.id,
  content: option.content || '',
  image_url: option.image_url || '',
  is_correct: !!option.is_correct,
});
const practiceItem = (section, objective, parent, question, index, size) => ({
  id: question.id,
  section_id: section.id,
  section_name: section.name || '',
  section_skill: '',
  objective_id: objective.id || null,
  objective_name: objective.name || '',
  objective_hint_html: objective.hint_html || '',
  objective_hint_audio_url: objective.hint_audio_url || '',
  cluster_id: parent ? parent.id : null,
  cluster_no: parent ? index + 1 : 1,
  cluster_size: parent ? size : 1,
  prompt_html: parent?.content || '',
  prompt_image_url: parent?.image_url || '',
  prompt_audio_url: parent?.audio_url || '',
  prompt_audio_replay_limit: parent?.audio_replay_limit ?? 1,
  content: question.content || '',
  question_type: question.question_type,
  score: Number(question.score) || 0,
  image_url: question.image_url || '',
  audio_url: question.audio_url || '',
  audio_replay_limit: question.audio_replay_limit ?? 1,
  has_audio: !!(question.audio_url || parent?.audio_url),
  options: (question.options || []).map(practiceOption),
});
const practicePaper = (exam) => {
  const questions = [];
  for (const section of exam?.sections || []) {
    for (const objective of section.objectives || []) {
      for (const question of objective.questions || []) {
        if (question.form_type === 'cluster') {
          const kids = question.children || [];
          kids.forEach((child, index) => {
            questions.push(practiceItem(section, objective, question, child, index, kids.length));
          });
        } else {
          questions.push(practiceItem(section, objective, null, question, 0, 1));
        }
      }
    }
  }
  const minutes = Number(exam?.duration_minutes) || 60;
  const maxScore = questions.reduce((sum, item) => sum + (Number(item.score) || 0), 0);
  return {
    student: { code: 'THU', name: 'Thi thử', gender: '', dob: '' },
    exam: {
      id: exam?.id,
      name: exam?.name,
      level: exam?.level || '',
      duration_minutes: minutes,
      type_name: exam?.exam_type_name || '',
      pass_score: exam?.pass_score ?? null,
      sections: (exam?.sections || []).map((section) => ({
        id: section.id,
        name: section.name,
        pass_score: section.pass_score ?? null,
      })),
      pass_groups: Array.isArray(exam?.pass_groups) ? exam.pass_groups : [],
    },
    session_name: exam?.name || '',
    exam_type_name: exam?.exam_type_name || '',
    require_camera: false,
    attempt: {
      status: 'pending',
      score: null,
      max_score: maxScore || Number(exam?.total_score) || 0,
      remaining_seconds: minutes * 60,
      server_now: new Date().toISOString(),
    },
    answers: {},
    review: {},
    questions,
  };
};
const loadPaper = () => (route.params.token
  ? JpExamService.getPublicPaper(route.params.token)
  : JpExamService.getTakePaper(route.params.id));
const beginPaper = () => (route.params.token
  ? JpExamService.startPublicTake(route.params.token)
  : JpExamService.startTake(route.params.id));
const sendPaper = (answers) => (route.params.token
  ? JpExamService.submitPublicTake(route.params.token, answers)
  : JpExamService.submitTake(route.params.id, answers));

let hydrating = false;
let saveTimer = null;

const readAnswer = (bag, id) => bag?.[id] || bag?.[String(id)] || null;
const filledAnswer = (answer) => !!answer && (
  (Array.isArray(answer.option_ids) && answer.option_ids.length > 0) || !!String(answer.text || '').trim()
);

const seatTaken = (error) => apiMessage(error, '').includes('máy khác');

const markSeatLost = () => {
  if (seatLost.value) return;
  seatLost.value = true;
  clearInterval(presenceTimer);
  presenceTimer = null;
  clearInterval(timer);
  stopExamGuard();
};

const rememberEpoch = (data) => {
  const epoch = Number(data?.client_epoch);
  if (epoch > 0) clientEpoch = epoch;
};

const leaveSeat = () => {
  if (isPractice.value || !route.params.token || done.value || seatLost.value || clientEpoch <= 0) return;
  const url = `${getApiBaseUrl()}/api/kaizen/jp-exam/public/take/${route.params.token}/release`;
  const body = new URLSearchParams({
    client_key: examClientKey(),
    client_tab: examClientTab(),
    client_epoch: String(clientEpoch),
  });
  if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url, body)) return;
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    keepalive: true,
  }).catch(() => {});
};

const pulseSeat = async () => {
  if (isPractice.value || !route.params.token || done.value || seatLost.value) return;
  try {
    rememberEpoch(await JpExamService.pulsePublicSeat(route.params.token));
  } catch (error) {
    if (seatTaken(error)) markSeatLost();
  }
};

const startPresence = () => {
  clearInterval(presenceTimer);
  if (isPractice.value || !route.params.token || done.value || seatLost.value) return;
  presenceTimer = setInterval(() => { pulseSeat(); }, 5000);
};

const applyPaper = (data) => {
  hydrating = true;
  rememberEpoch(data);
  syncServerClock(data?.attempt?.server_now);
  paper.value = data;
  remaining.value = Number(data?.attempt?.remaining_seconds || 0);
  if (isPractice.value) currentId.value = null;
  if (!currentId.value) {
    const savedId = !isPractice.value ? readProgress(positionKey()) : null;
    const questions = data?.questions || [];
    const found = questions.find((item) => String(item.id) === String(savedId));
    currentId.value = found?.id || questions[0]?.id || null;
  }
  const saved = data?.answers || {};
  let local = {};
  if (!isPractice.value) {
    try { local = JSON.parse(readProgress(cacheKey()) || '{}'); } catch { local = {}; }
  }
  for (const item of data?.questions || []) {
    const fromServer = readAnswer(saved, item.id);
    const fromLocal = readAnswer(local, item.id);
    const answer = filledAnswer(fromServer) ? fromServer : (fromLocal || fromServer || {});
    picks[item.id] = answer.option_ids || [];
    single[item.id] = answer.option_ids?.[0] || null;
    texts[item.id] = answer.text || '';
    audioPlays[item.id] = Math.max(Number(fromServer?.audio_plays) || 0, Number(fromLocal?.audio_plays) || 0);
  }
  loadFlags();
  nextTick(() => {
    hydrating = false;
    markExamImages();
    if (entered.value && !done.value) scheduleSave();
  });
};

const payload = () => {
  const answers = {};
  for (const item of paper.value?.questions || []) {
    answers[item.id] = {
      option_ids: item.question_type === 'Trắc nghiệm chọn nhiều'
        ? (picks[item.id] || [])
        : (single[item.id] ? [single[item.id]] : []),
      text: texts[item.id] || '',
      audio_plays: Number(audioPlays[item.id] || 0),
    };
  }
  if (!isPractice.value) writeProgress(cacheKey(), JSON.stringify(answers));
  return answers;
};

const scheduleSave = () => {
  if (hydrating || !entered.value || done.value || !route.params.token) return;
  payload();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { persistAnswers(); }, 800);
};

const persistAnswers = async () => {
  if (hydrating || !entered.value || done.value || !route.params.token || submitting.value) return;
  const answers = payload();
  try {
    await JpExamService.savePublicAnswers(route.params.token, answers);
  } catch (error) {
    const message = apiMessage(error, '');
    if (seatTaken(error)) markSeatLost();
    else if (message.includes('kết thúc')) submit(true);
    else if (message.includes('đã được nộp')) settleClosedExam();
  }
};

const flushAnswers = () => {
  if (hydrating || !entered.value || done.value || !route.params.token) return;
  const answers = payload();
  const url = `${getApiBaseUrl()}/api/kaizen/jp-exam/public/take/${route.params.token}/answers`;
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Exam-Client': examClientKey(),
      'X-Exam-Tab': examClientTab(),
    },
    body: JSON.stringify({ answers }),
    keepalive: true,
  }).catch(() => {});
};

const notify = (type, message) => {
  ElMessage({ type, message, appendTo: wrapperRef.value || document.body, duration: 4000, showClose: true });
};

const load = async () => {
  loading.value = true;
  try {
    if (isPractice.value) {
      clearPracticeProgress();
      wipeAnswers();
      entered.value = false;
      currentId.value = null;
      minSectionIndex.value = 0;
      applyPaper(practicePaper(await JpExamService.previewExam(props.practiceExamId)));
    } else {
      applyPaper(await loadPaper());
      if (requireCamera.value) warmupProctor();
      restoreSectionLock();
      startPresence();
    }
  } catch (error) {
    if (seatTaken(error)) markSeatLost();
    notify('error', apiMessage(error, 'Không tải được bài thi'));
  } finally {
    loading.value = false;
  }
};

const startClock = () => {
  clearInterval(timer);
  timer = setInterval(() => {
    if (remaining.value <= 0) {
      clearInterval(timer);
      submit(true);
      return;
    }
    remaining.value -= 1;
  }, 1000);
};

const gradePractice = () => {
  const answers = payload();
  const review = {};
  let score = 0;
  for (const item of paper.value?.questions || []) {
    const answer = answers[item.id] || {};
    const selected = [...new Set((answer.option_ids || []).map((id) => Number(id)).filter(Boolean))];
    const correct = (item.options || []).filter((option) => option.is_correct).map((option) => Number(option.id));
    let ok = false;
    if (item.question_type === 'Tự luận') {
      const given = answerKey(answer.text);
      const accepted = (item.options || [])
        .filter((option) => option.is_correct)
        .map((option) => answerKey(option.content))
        .filter(Boolean);
      ok = !!given && accepted.includes(given);
    } else if (item.question_type === 'Trắc nghiệm chọn nhiều') {
      ok = selected.length === correct.length && selected.every((id) => correct.includes(id));
    } else {
      ok = selected.length === 1 && correct.length === 1 && selected[0] === correct[0];
    }
    const awarded = ok ? Number(item.score) || 0 : 0;
    score += awarded;
    review[item.id] = { awarded };
  }
  const maxScore = (paper.value?.questions || []).reduce((sum, item) => sum + (Number(item.score) || 0), 0);
  paper.value = {
    ...paper.value,
    review,
    attempt: {
      ...paper.value.attempt,
      status: 'submitted',
      score,
      max_score: maxScore,
    },
  };
};

const start = async () => {
  if (isPractice.value) {
    if (!paper.value?.questions?.length) {
      notify('warning', 'Đề chưa có câu hỏi.');
      return;
    }
    if (!practiceCamera.value) {
      entered.value = true;
      await nextTick();
      lockExamAudio();
      startClock();
      return;
    }
    loading.value = true;
    try {
      await requestExamFullscreen();
      entered.value = true;
      await nextTick();
      if (window.matchMedia('(max-width: 640px)').matches) proctorCollapsed.value = true;
      await startProctor();
      lockExamAudio();
      startClock();
      startExamGuard();
    } catch (error) {
      clearInterval(timer);
      stopExamGuard();
      entered.value = false;
      notify('error', cameraErrorMessage(error));
    } finally {
      loading.value = false;
    }
    return;
  }
  if (!route.params.token) {
    notify('warning', 'Học viên vào thi bằng link phòng thi.');
    return;
  }
  const attempt = paper.value?.attempt;
  const now = serverNowMs();
  if (attempt?.status !== 'in_progress' && attempt?.opens_at && now < new Date(attempt.opens_at).getTime()) {
    notify('warning', 'Chưa đến giờ thi.');
    return;
  }
  if (attempt?.status !== 'in_progress' && attempt?.closes_at && now >= new Date(attempt.closes_at).getTime()) {
    notify('warning', 'Ca thi đã kết thúc.');
    return;
  }
  loading.value = true;
  try {
    await requestExamFullscreen();
    entered.value = true;
    await nextTick();
    if (requireCamera.value && window.matchMedia('(max-width: 640px)').matches) proctorCollapsed.value = true;
    const paperPromise = beginPaper();
    const proctorPromise = requireCamera.value ? startProctor() : Promise.resolve();
    applyPaper(await paperPromise);
    restoreSectionLock();
    loading.value = false;
    if (done.value) {
      stopExamGuard();
      entered.value = false;
      notify('success', 'Hết giờ, bài đã được nộp');
      return;
    }
    await proctorPromise;
    lockExamAudio();
    startClock();
    startExamGuard();
  } catch (error) {
    clearInterval(timer);
    stopExamGuard();
    entered.value = false;
    if (seatTaken(error)) {
      markSeatLost();
      return;
    }
    const cameraDenied = requireCamera.value && (error?.name === 'NotAllowedError' || error?.name === 'NotFoundError' || !error?.response);
    notify('error', cameraDenied ? cameraErrorMessage(error) : apiMessage(error, 'Không bắt đầu được bài thi'));
  } finally {
    loading.value = false;
  }
};

const inOpenSection = (id) => questionSectionIndex(id) === minSectionIndex.value;
const move = (step) => {
  const next = paper.value.questions[currentIndex.value + step];
  if (!next || !inOpenSection(next.id)) return;
  payload();
  persistAnswers();
  currentId.value = next.id;
  writeProgress(positionKey(), String(next.id));
};
const selectQuestion = (id) => {
  if (!inOpenSection(id)) return;
  payload();
  persistAnswers();
  currentId.value = id;
  writeProgress(positionKey(), String(id));
};
const openSection = (section) => {
  const index = sections.value.indexOf(section);
  if (index !== minSectionIndex.value) return;
  const first = section?.questions?.[0];
  if (first) selectQuestion(first.id);
};
const restoreSectionLock = () => {
  const value = Number(readProgress(sectionLockKey()) || 0);
  const list = sections.value;
  minSectionIndex.value = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  if (minSectionIndex.value >= list.length) minSectionIndex.value = Math.max(0, list.length - 1);
  if (activeSectionIndex.value < minSectionIndex.value) {
    const first = list[minSectionIndex.value]?.questions?.[0];
    if (first) currentId.value = first.id;
  }
};
const saveSectionScore = async () => {
  const answers = payload();
  if (isPractice.value || !route.params.token) return true;
  const sectionName = activeSection.value?.name;
  if (!sectionName) {
    notify('error', 'Không xác định được phần thi');
    return false;
  }
  try {
    await JpExamService.savePublicSectionScore(route.params.token, sectionName, answers);
    return true;
  } catch (error) {
    const message = apiMessage(error, '');
    if (message.includes('kết thúc')) submit(true);
    else if (message.includes('đã được nộp')) settleClosedExam();
    else notify('error', message || 'Không lưu được điểm phần này');
    return false;
  }
};
const finishingSection = ref(false);
const sectionConfirmOpen = ref(false);
const askFinishSection = () => {
  if (submitting.value || done.value || finishingSection.value) return;
  const missing = (activeSection.value?.questions || []).filter((item) => !answered(item));
  if (missing.length) {
    notify('warning', `Còn ${missing.length} câu chưa chọn đáp án trong phần này.`);
    selectQuestion(missing[0].id);
    return;
  }
  if (!isLastSection.value) {
    sectionConfirmOpen.value = true;
    return;
  }
  finishSection();
};
const finishSection = async () => {
  if (submitting.value || done.value || finishingSection.value) return;
  sectionConfirmOpen.value = false;
  const finishedIndex = activeSectionIndex.value;
  const next = sections.value[finishedIndex + 1];
  finishingSection.value = true;
  try {
    if (!(await saveSectionScore())) return;
    if (!next) {
      submit(false);
      return;
    }
    minSectionIndex.value = finishedIndex + 1;
    if (!isPractice.value) writeProgress(sectionLockKey(), String(minSectionIndex.value));
    const first = next.questions?.[0];
    if (first) currentId.value = first.id;
    notify('success', 'Đã nộp phần này. Không quay lại phần trước được.');
  } finally {
    finishingSection.value = false;
  }
};

const settleClosedExam = async () => {
  clearInterval(timer);
  clearTimeout(saveTimer);
  try {
    applyPaper(await loadPaper());
  } catch {
    return;
  }
  if (!done.value) return;
  removeProgress(cacheKey());
  removeProgress(flagKey());
  removeProgress(positionKey());
  submitConfirmOpen.value = false;
  sectionConfirmOpen.value = false;
  stopExamGuard();
  entered.value = false;
};

const submit = async (auto) => {
  if (submitting.value || done.value) return;
  if (!auto) {
    submitConfirmOpen.value = true;
    return;
  }
  if (isPractice.value) {
    clearInterval(timer);
    clearTimeout(saveTimer);
    sessionStorage.removeItem(sectionLockKey());
    gradePractice();
    submitConfirmOpen.value = false;
    stopExamGuard();
    entered.value = false;
    notify('success', remaining.value <= 0 ? 'Hết giờ, đã chấm bài thi thử' : 'Đã chấm bài thi thử');
    return;
  }
  clearInterval(timer);
  clearTimeout(saveTimer);
  submitting.value = true;
  loading.value = true;
  try {
    applyPaper(await sendPaper(payload()));
    removeProgress(cacheKey());
    removeProgress(flagKey());
    removeProgress(sectionLockKey());
    removeProgress(positionKey());
    submitConfirmOpen.value = false;
    stopExamGuard();
    entered.value = false;
    notify('success', remaining.value <= 0 ? 'Hết giờ, bài đã được nộp' : 'Đã nộp bài');
  } catch (error) {
    const message = apiMessage(error, '');
    if (message.includes('đã được nộp') || message.includes('kết thúc')) {
      await settleClosedExam();
      if (done.value) notify('success', 'Hết giờ, bài đã được nộp');
      else notify('error', message || 'Không nộp được bài');
    } else {
      notify('error', message || 'Không nộp được bài');
      if (entered.value) startClock();
    }
  } finally {
    submitting.value = false;
    loading.value = false;
  }
};

watch([picks, single, texts], () => scheduleSave(), { deep: true });

watch(examLocked, (locked) => {
  if (locked) closeImageViewer();
});

watch(currentId, async () => {
  closeImageViewer();
  audioTime.value = 0;
  audioDuration.value = 0;
  audioPlaying.value = false;
  await nextTick();
  if (!mondaiSlide.value && isMondai(current.value)) {
    const node = examMainRef.value?.querySelector(`[data-ask-id="${currentId.value}"]`);
    const scroller = examMainRef.value;
    if (node && scroller) {
      const delta = node.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.scrollTo({ top: Math.max(0, scroller.scrollTop + delta - 12), behavior: 'smooth' });
    }
  }
  markExamImages();
  lockExamAudio();
  const duration = Number(audioEl()?.duration);
  if (Number.isFinite(duration)) audioDuration.value = duration;
});

const onPageHide = () => {
  clearInterval(presenceTimer);
  presenceTimer = null;
  flushAnswers();
  leaveSeat();
};
const onPageShow = (event) => {
  if (!event?.persisted) return;
  load();
};
window.addEventListener('pagehide', onPageHide);
window.addEventListener('beforeunload', leaveSeat);
window.addEventListener('pageshow', onPageShow);
const gateTimer = setInterval(() => { gateTick.value += 1; }, 1000);
watch(() => props.practiceExamId, (id, previous) => {
  if (id == null || id === '' || id === previous) return;
  load();
});
load();
onBeforeUnmount(() => {
  mondaiSlideQuery.removeEventListener('change', syncMondaiSlide);
  clearInterval(gateTimer);
  clearInterval(timer);
  clearInterval(presenceTimer);
  clearTimeout(saveTimer);
  window.removeEventListener('pagehide', onPageHide);
  window.removeEventListener('beforeunload', leaveSeat);
  window.removeEventListener('pageshow', onPageShow);
  flushAnswers();
  leaveSeat();
  stopExamGuard();
});
</script>

<style scoped>
.take { min-height: 100vh; background: #f4f6f8; color: #1f2933; }
.take.is-result, .take.is-result:fullscreen, .take.is-result:-webkit-full-screen { background: #fff; }
.take:fullscreen, .take:-webkit-full-screen { height: 100%; overflow: hidden; background: #fff; }
.take :deep(.el-image-viewer__wrapper) { position: fixed; inset: 0; }
.take :deep(.el-image-viewer__mask),
.take :deep(.el-image-viewer__canvas) { width: 100%; height: 100%; }
.take :deep(.el-image-viewer__img) { max-width: 92vw; max-height: 88vh; }
.card { background: #fff; border-radius: 12px; padding: 24px; }
.intro, .empty { max-width: 760px; margin: 32px auto; }
.take.is-intro {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  box-sizing: border-box;
  color: #10203a;
  background:
    radial-gradient(1200px 520px at 50% -10%, rgba(79, 140, 255, 0.38), transparent 58%),
    radial-gradient(900px 480px at 100% 110%, rgba(56, 189, 248, 0.22), transparent 50%),
    linear-gradient(180deg, #eef4ff 0%, #f7f9fc 48%, #eef6ff 100%);
}
.orbit {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(18px);
  opacity: 0.7;
  animation: drift 14s ease-in-out infinite;
}
.blob-a {
  width: 280px;
  height: 280px;
  left: -80px;
  top: 12%;
  background: #93c5fd;
}
.blob-b {
  width: 340px;
  height: 340px;
  right: -90px;
  bottom: -60px;
  background: #67e8f9;
  animation-duration: 18s;
  animation-direction: reverse;
}
.blob-c {
  width: 180px;
  height: 180px;
  left: 18%;
  bottom: 12%;
  background: #c4b5fd;
  animation-duration: 12s;
}
.ring {
  position: absolute;
  width: 520px;
  height: 520px;
  left: 50%;
  top: 46%;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(59, 130, 246, 0.16);
  border-radius: 50%;
  animation: pulse-ring 6s ease-out infinite;
}
.ring::before,
.ring::after {
  content: '';
  position: absolute;
  inset: 46px;
  border: 1px solid rgba(59, 130, 246, 0.1);
  border-radius: 50%;
}
.ring::after { inset: 92px; }
.confirm-card {
  position: relative;
  z-index: 1;
  width: min(680px, 100%);
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 24px;
  padding: 38px 46px 32px;
  box-sizing: border-box;
  box-shadow:
    0 24px 60px rgba(37, 99, 235, 0.14),
    0 2px 8px rgba(15, 23, 42, 0.04);
  backdrop-filter: blur(18px);
  animation: confirmRise 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes confirmRise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
.confirm-title {
  margin: 0 0 24px;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #2563eb;
  text-align: center;
  text-transform: uppercase;
}
.confirm-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.confirm-col {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.confirm-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}
.confirm-val {
  font-size: 15px;
  font-weight: 800;
  color: #0f172a;
  word-break: break-word;
  line-height: 1.35;
}
.confirm-divider {
  height: 1px;
  background: rgba(147, 197, 253, 0.45);
  margin: 0 0 22px;
}
.confirm-info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 28px;
  padding: 16px 20px;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(239, 246, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%);
  box-shadow: inset 0 0 0 1px rgba(147, 197, 253, 0.45);
}
.confirm-info-item {
  display: flex;
  align-items: baseline;
  font-size: 14.5px;
  line-height: 1.5;
}
.practice-cam {
  align-items: center;
}
.practice-cam :deep(.el-switch) {
  height: 28px;
}
.confirm-info-label {
  color: #64748b;
  min-width: 155px;
  font-weight: 600;
  flex-shrink: 0;
}
.confirm-info-val {
  color: #0f172a;
  font-weight: 700;
  word-break: break-word;
}
.confirm-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 14px;
}
.btn-confirm-back {
  height: 46px;
  padding: 0 34px;
  background: #ffffff;
  border: 1.5px solid #dbeafe;
  color: #2563eb;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.btn-confirm-back:hover {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1d4ed8;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.12);
}
.btn-confirm-start {
  height: 46px;
  padding: 0 42px;
  background: linear-gradient(180deg, #4f8cff 0%, #2563eb 100%);
  border: 0;
  color: #ffffff;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.28);
  transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
}
.btn-confirm-start:hover:not(:disabled) {
  transform: translateY(-1px);
  filter: brightness(1.04);
  box-shadow: 0 14px 26px rgba(37, 99, 235, 0.34);
}
.btn-confirm-start:active:not(:disabled) {
  transform: translateY(0);
}
.btn-confirm-start:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  filter: grayscale(0.4);
  box-shadow: none;
  transform: none;
}
.confirm-card .exam-warn {
  margin-top: 18px;
  padding: 12px 16px;
  border-radius: 12px;
  text-align: center;
  background: #fff7ed;
  border: 1px solid #fdba74;
}
.confirm-card .exam-warn .exam-rule {
  margin: 0;
  color: #9a3412;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.55;
}
.confirm-card .exam-warn .exam-rule + .exam-rule {
  margin-top: 4px;
}
@keyframes drift {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(18px, -22px, 0) scale(1.08); }
}
@keyframes pulse-ring {
  0%, 100% { opacity: 0.55; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.04); }
}
@media (max-width: 640px) {
  .confirm-card {
    padding: 24px 20px;
    border-radius: 14px;
  }
  .confirm-title {
    font-size: 19px;
    margin-bottom: 20px;
  }
  .confirm-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .confirm-info-item {
    flex-direction: column;
    gap: 2px;
  }
  .confirm-info-label {
    min-width: auto;
  }
  .confirm-actions {
    flex-direction: column-reverse;
    gap: 10px;
  }
  .btn-confirm-back, .btn-confirm-start {
    width: 100%;
  }
}
.exam-rule { margin: 16px 0 0; color: #b45309; font-size: 13px; line-height: 1.5; }
.result-page { min-height: 100vh; display: flex; justify-content: center; padding: 64px 24px 40px; background: #fff; box-sizing: border-box; }
.result-page button { font-family: inherit; }
.result-sheet { width: min(560px, 100%); text-align: center; color: #1f2937; }
.result-sheet h1 { margin: 0 0 14px; font-size: 26px; font-weight: 800; letter-spacing: 0.08em; }
.result-lead { margin: 0; color: #6b7280; font-size: 14px; line-height: 1.55; }
.result-time { margin: 6px 0 0; color: #64748b; font-size: 14px; font-weight: 600; }
.result-time strong { color: #1d4ed8; font-size: 22px; font-weight: 800; line-height: 1; }
.result-who { display: flex; flex-direction: column; align-items: center; gap: 4px; margin: 0 0 16px; }
.result-who strong { color: #1d4ed8; font-size: 22px; font-weight: 800; line-height: 1.3; }
.result-code { display: inline-flex; align-items: center; gap: 8px; color: #64748b; font-size: 14px; font-weight: 600; }
.result-code :deep(.el-tag) { height: 26px; padding: 0 10px; border: none; font-weight: 700; }
.gauge { position: relative; margin: 56px 4px 0; text-align: left; }
.gauge-bubble { position: absolute; top: -38px; background: #2f9cf0; color: #fff; font-weight: 800; font-size: 14px; line-height: 1; padding: 6px 10px; border-radius: 8px; white-space: nowrap; }
.gauge-bubble::after { content: ''; position: absolute; left: 50%; bottom: -5px; transform: translateX(-50%); border: 6px solid transparent; border-top-color: #2f9cf0; border-bottom: 0; }
.gauge-track { position: relative; height: 12px; border-radius: 99px; background: #d7efff; overflow: hidden; }
.gauge.is-jft .gauge-track {
  overflow: visible;
  background: linear-gradient(90deg, #f6e4ee 0%, #f0c2d4 42%, #f2c7a8 62%, #eadfa6 78%, #c9e2c0 100%);
}
.gauge-fill { display: block; height: 100%; background: #2f9cf0; border-radius: 99px; }
.gauge-scale { position: relative; display: flex; justify-content: space-between; margin-top: 6px; color: #9ca3af; font-size: 13px; min-height: 18px; }
.gauge-scale.is-jft { min-height: 36px; margin-top: 10px; color: #64748b; }
.gauge-bound { font-weight: 700; }
.gauge-mark { position: absolute; top: 0; display: flex; flex-direction: column; align-items: center; line-height: 1.15; white-space: nowrap; transform: translateX(-50%); }
.gauge-mark i { position: absolute; top: -22px; width: 2px; height: 22px; background: #64748b; }
.gauge-mark b { font-size: 12px; font-weight: 800; color: #475569; }
.gauge-mark small { margin-top: 2px; color: #64748b; font-size: 11px; font-weight: 700; }
.gauge-pass { position: absolute; top: 0; transform: translateX(-50%); }
.stat-box { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; background: #f4f8fb; border-radius: 8px; padding: 18px 8px 14px; margin-top: 22px; }
.stat-box.triple { grid-template-columns: repeat(3, 1fr); }
.stat-box small { display: block; margin-bottom: 6px; color: #6b7280; font-size: 13px; }
.stat-box strong { color: #2f9cf0; font-size: 28px; font-weight: 800; line-height: 1; }
.stat-box strong.is-pass { color: #15803d; }
.stat-box strong.is-fail { color: #b91c1c; }
.result-verdict { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 14px 0 0; text-align: center; font-size: 18px; font-weight: 800; color: #15803d; }
.result-verdict.fail { color: #b91c1c; }
.result-info { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; color: #b91c1c; cursor: help; outline: none; }
.result-info svg { width: 18px; height: 18px; }
.result-fails { display: none; position: absolute; top: calc(100% + 8px); left: 50%; z-index: 5; width: max-content; max-width: min(420px, 80vw); margin: 0; padding: 8px 12px; list-style: none; transform: translateX(-50%); border: 1px solid #fecaca; border-radius: 8px; background: #fff; color: #b91c1c; font-size: 13px; font-weight: 600; line-height: 1.5; text-align: left; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12); }
.result-info:hover .result-fails,
.result-info:focus-visible .result-fails { display: block; }
.result-sheet h2 { margin: 28px 0 14px; text-align: left; font-size: 15px; font-weight: 700; }
.part-row { display: grid; grid-template-columns: 148px 1fr; gap: 14px; align-items: center; margin-bottom: 12px; }
.part-row > span { text-align: right; color: #374151; font-size: 14px; }
.part-track { position: relative; height: 16px; border-radius: 99px; background: #d7efff; overflow: hidden; }
.part-fill { display: flex; justify-content: flex-end; align-items: center; height: 100%; min-width: 0; background: #2f9cf0; border-radius: 99px; }
.part-fill em, .part-track .outside { font-style: normal; font-size: 12px; font-weight: 800; }
.part-fill em { color: #fff; padding-right: 8px; }
.part-track .outside { position: absolute; top: 0; height: 100%; display: flex; align-items: center; margin-left: 8px; color: #2f9cf0; }
.btn-close { margin-top: 22px; border: 0; background: #2f9cf0; color: #fff; font-weight: 800; font-size: 15px; border-radius: 6px; min-width: 92px; height: 36px; padding: 0 22px; cursor: pointer; }
.btn-close:hover { background: #1d8fe6; }
.testing-container { position: relative; height: 100vh; height: 100dvh; display: flex; flex-direction: column; background: #fff; color: #1f2937; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; overflow: hidden; }
.take:fullscreen .testing-container, .take:-webkit-full-screen .testing-container { height: 100%; }
.testing-container.is-locked { visibility: hidden; }
.exam-top { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 40px; padding: 2px 12px; background: #fff; border-bottom: 1px solid #eef0f3; }
.exam-top-meta { grid-column: 2; display: flex; gap: 16px; justify-content: center; font-weight: 700; font-size: 13px; white-space: nowrap; }
.exam-top-actions { grid-column: 3; justify-self: end; display: flex; align-items: center; gap: 8px; }
.exam-clock { display: flex; align-items: center; gap: 6px; }
.exam-clock svg { width: 18px; height: 18px; }
.exam-clock small { display: block; color: #16a34a; font-size: 10px; font-weight: 700; line-height: 1; }
.exam-clock strong { display: block; font-size: 15px; font-variant-numeric: tabular-nums; letter-spacing: 0.3px; line-height: 1.05; }
.exam-clock strong.danger { color: #dc2626; }
.btn-end-practice { border: 1px solid #fecaca; background: #fff; color: #b91c1c; font-weight: 800; font-size: 13px; border-radius: 5px; height: 28px; padding: 0 10px; cursor: pointer; }
.btn-end-practice:hover { background: #fef2f2; }
.btn-finish { border: 0; background: #f5a30a; color: #fff; font-weight: 800; font-size: 13px; border-radius: 5px; min-width: 108px; height: 28px; padding: 0 12px; cursor: pointer; }
.btn-finish:hover { background: #e09408; }
.exam-banner { display: flex; justify-content: space-between; gap: 12px; align-items: center; background: #00a3e8; color: #fff; font-weight: 700; font-size: 13px; line-height: 1.2; padding: 3px 14px; }
.exam-banner span:last-child { text-align: right; }
.exam-sections { display: flex; justify-content: center; gap: 0; background: #eceff3; padding-top: 2px; border-bottom: 1px solid #e5e7eb; }
.exam-tab-wrap { display: flex; }
.exam-tab { position: relative; min-width: 120px; border: 0; border-right: 1px solid #e6e8eb; background: #fff; color: #4b5563; font-weight: 700; font-size: 13px; line-height: 1.2; padding: 4px 14px 2px; cursor: pointer; }
.exam-tab.active { background: #2563eb; color: #fff; z-index: 1; }
.exam-tab.done { color: #15803d; }
.exam-tab:disabled { cursor: not-allowed; opacity: 0.72; pointer-events: none; }
.exam-tab-wrap:has(.exam-tab:disabled) { cursor: not-allowed; }
.tab-mark { display: block; height: 2px; margin: 3px auto 0; border-radius: 99px; background: transparent; }
.tab-mark.active { width: 64%; height: 3px; background: #fff; }
.tab-mark.progress { background: #d1d5db; }
.tab-mark.idle { width: 5px; height: 5px; margin-top: 2px; background: #2f9cf0; }
.exam-body { flex: 1; min-height: 0; display: flex; }
.exam-side { width: 220px; flex: none; align-self: stretch; min-height: 0; margin: 14px 8px 14px 14px; padding: 12px; border: 1px solid #e5e7eb; border-radius: 4px; overflow: auto; }
.exam-side h2 { margin: 0 0 12px; font-size: 14px; font-weight: 700; }
.q-sections { display: flex; flex-direction: column; gap: 10px; }
.q-section { padding: 8px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; }
.q-section.on { border-color: #93c5fd; background: #f8fbff; }
.q-section h3 { margin: 0 0 8px; color: #64748b; font-size: 12px; font-weight: 700; line-height: 1.35; }
.q-section.on h3 { color: #1d4ed8; }
.q-section.done h3 { color: #15803d; }
.q-section.locked h3 { color: #94a3b8; }
.q-nav { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.q-cluster { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 6px; padding: 8px; border: 1px solid #c7d7fe; border-radius: 10px; background: linear-gradient(180deg, #eff4ff 0%, #fff 100%); }
.q-cluster-label { color: #1d4ed8; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; }
.q-cluster-nums { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.q-num { position: relative; height: 34px; border: 1px solid #d5d9e0; border-radius: 3px; background: #fff; color: #111827; font-weight: 700; cursor: pointer; }
.q-num.is-cluster { border-radius: 8px; border-color: #bfdbfe; }
.q-num.filled { background: #2f9cf0; border-color: #2f9cf0; color: #fff; }
.q-num.on:not(.filled) { border: 2px solid #2f9cf0; }
.q-num.on.filled { box-shadow: inset 0 0 0 2px #0b66b8; }
.q-num:disabled { cursor: not-allowed; opacity: 0.45; }
.q-corner { position: absolute; top: 0; right: 0; border-top: 11px solid #ef3b3b; border-left: 11px solid transparent; }
.exam-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; padding: 10px 16px 12px; overflow: auto; }
.q-panel { position: relative; flex: none; overflow: visible; padding: 2px 32px 0 0; }
.exam-main.is-mondai .q-panel { padding-right: 8px; }
.bookmark { position: absolute; top: 0; right: 0; border: 0; background: transparent; color: #f5a30a; cursor: pointer; padding: 0; }
.bookmark path { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
.bookmark.on path { fill: currentColor; }
.objective-hint { margin: 0 0 12px; border: 1px solid #fde68a; border-radius: 12px; background: #fffbeb; overflow: visible; }
.mondai .objective-hint { margin: 0; }
.objective-hint:not(.is-open) { overflow: hidden; }
.objective-hint-toggle { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 14px; border: 0; background: transparent; color: #b45309; font-size: 13px; font-weight: 800; cursor: pointer; text-align: left; }
.objective-hint-toggle:hover { background: #fef3c7; }
.objective-hint-action { flex: none; font-size: 12px; font-weight: 700; color: #92400e; }
.objective-hint-body { min-width: 0; max-width: 100%; padding: 0 14px 12px; overflow: visible; }
.objective-hint audio { display: block; width: min(420px, 100%); max-width: 100%; margin-top: 8px; }
.objective-hint :deep(img) { display: block; width: auto !important; max-width: min(360px, 100%) !important; height: auto !important; max-height: 200px !important; margin-top: 8px; object-fit: contain; }
.q-objective { margin: 0 0 8px; color: #0f172a; font-size: 16px; font-weight: 800; }
.q-objective :deep(p) { margin: 0; }
.q-objective :deep(ruby),
.mondai-head-copy :deep(ruby),
.html :deep(ruby) {
  display: inline-block;
  position: relative;
  vertical-align: baseline;
  line-height: 1;
  text-align: center;
  padding-top: 0.75em;
  white-space: nowrap;
}
.q-objective :deep(rt),
.mondai-head-copy :deep(rt),
.html :deep(rt) {
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  margin: 0;
  text-align: center;
  font-size: 0.55em;
  line-height: 1;
  color: #666;
  white-space: nowrap;
  pointer-events: none;
}
.mondai-head-copy :deep(p) { margin: 0; }
.q-stem { display: flex; gap: 6px; align-items: baseline; font-size: 19px; font-weight: 700; line-height: 1.85; color: #111827; }
.q-no { font-weight: 800; }
.q-stem .html { flex: 1; min-width: 0; }
.html :deep(p) { margin: 0; line-height: 1.85; }
.q-stem :deep(p),
.q-stem :deep(span):not(.q-zoom-note),
.q-stem :deep(div),
.mondai-passage :deep(p),
.mondai-passage :deep(span):not(.q-zoom-note),
.mondai-passage :deep(div),
.mondai-ask-text :deep(p),
.mondai-ask-text :deep(span):not(.q-zoom-note),
.mondai-ask-text :deep(div) {
  font-size: inherit !important;
  font-weight: inherit;
}
.passage { padding: 12px; background: #f8fafc; border-radius: 8px; margin-bottom: 12px; }
.exam-main.is-mondai { overflow: hidden; }
.exam-main.is-mondai .q-panel { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.mondai { display: flex; flex: 1; flex-direction: column; gap: 0; min-height: 0; margin-bottom: 0; overflow: hidden; }
.mondai-pin { flex: none; display: flex; flex-direction: column; gap: 12px; max-height: 46%; overflow: auto; padding-bottom: 10px; background: #fff; }
.mondai-scroll { flex: 1; min-height: 0; overflow: auto; padding-top: 12px; }
.mondai-head { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 52%, #0ea5e9 100%); color: #fff; box-shadow: 0 10px 24px rgba(37, 99, 235, 0.18); }
.mondai-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 56px; height: 28px; padding: 0 10px; border-radius: 999px; background: rgba(255, 255, 255, 0.16); font-size: 12px; font-weight: 800; letter-spacing: 0.12em; }
.mondai-head-copy { min-width: 0; }
.mondai-head-copy strong { display: block; font-size: 16px; line-height: 1.3; }
.mondai-head-copy small { display: block; margin-top: 2px; color: rgba(255, 255, 255, 0.82); font-size: 12px; }
.mondai-passage { padding: 16px 18px; background: #f8fbff; border: 1px solid #dbeafe; border-radius: 14px; font-size: 19px; font-weight: 700; line-height: 1.85; color: #111827; box-shadow: inset 4px 0 0 #3b82f6; }
.mondai-passage :deep(ol), .mondai-passage :deep(ul) { margin: 0; padding-left: 0; list-style: none; }
.mondai-passage :deep(li) { display: block; }
.mondai-slide-nav { display: none; align-items: center; justify-content: flex-end; gap: 8px; }
.mondai-slide-nav span { min-width: 36px; text-align: center; color: #334155; font-size: 13px; font-weight: 800; font-variant-numeric: tabular-nums; }
.mondai-arrow { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 1px solid #bfdbfe; border-radius: 50%; background: #fff; color: #1d4ed8; cursor: pointer; }
.mondai-arrow:hover:not(:disabled) { background: #eff6ff; }
.mondai-arrow:disabled { opacity: 0.35; cursor: default; }
.mondai-viewport { display: flex; flex-direction: column; gap: 14px; overflow: visible; }
.mondai-ask { position: relative; width: auto; transform: none; pointer-events: auto; padding: 14px 14px 6px; border: 1px solid #e5e7eb; border-radius: 14px; background: #fff; }
.mondai-ask.on { border-color: #93c5fd; }
.mondai-ask-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.mondai-no { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; background: #eff6ff; color: #1d4ed8; font-size: 13px; font-weight: 800; }
.mondai-ask.on .mondai-no { background: #2563eb; color: #fff; }
.mondai-ask-head strong { font-size: 17px; }
.mondai-ask-text { font-size: 19px; font-weight: 700; line-height: 1.85; color: #111827; }
.mondai-answers { margin-top: 12px; }
.mondai-answers .answer-grid { gap: 8px; }
.mondai-answers .answer-cell { min-height: 44px; margin: 0; padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; }
.mondai-answers .answer-cell:nth-child(odd) { border-right: 1px solid #e5e7eb; }
.mondai-answers .answer-cell.on { border-color: #3b82f6; background: #eff6ff; }
.mondai-answers .answer-copy em { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; margin-right: 2px; border-radius: 50%; background: #f1f5f9; color: #334155; font-size: 12px; font-style: normal; font-weight: 800; }
.mondai-answers .answer-cell.on .answer-copy em { background: #2563eb; color: #fff; }
.bookmark.inline { position: static; margin-left: auto; }
.q-zoom-note { display: flex; align-items: center; width: fit-content; max-width: 100%; margin: 8px 0 4px; padding: 3px 10px; border-radius: 999px; background: #eff6ff; color: #1d4ed8; font-size: 12px !important; font-weight: 600 !important; line-height: 1.35; letter-spacing: 0.01em; cursor: zoom-in; }
.answer-copy > .q-zoom-note { flex: 1 0 100%; }
.q-image, .q-option-image, .html :deep(img) { cursor: zoom-in; }
.q-image { display: block; width: auto; max-width: min(520px, 100%); max-height: 280px; margin: 6px 0 0; object-fit: contain; }
.html :deep(img) { display: block; width: auto; max-width: min(520px, 100%); max-height: 280px; height: auto; margin: 6px 0 0; object-fit: contain; }
.q-option-image,
.answer-copy :deep(img) { display: block; width: auto; max-width: min(150px, 100%); max-height: 92px; height: auto; margin: 4px 0 0; object-fit: contain; }
.player { display: flex; align-items: center; gap: 10px; max-width: 480px; margin: 10px 0 0; }
.player audio { display: none; }
.play-btn { width: 36px; height: 36px; flex: none; border: 0; border-radius: 50%; background: #2f9cf0; display: grid; place-items: center; cursor: pointer; }
.play-btn:disabled { background: #cbd5e1; cursor: default; }
.replay-left { flex: none; min-width: 36px; color: #64748b; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
.track { position: relative; flex: 1; height: 28px; border: 1px solid #d7dde5; border-radius: 999px; background: #fff; overflow: hidden; }
.track-fill { position: absolute; left: 0; top: 0; bottom: 0; background: #5eb6f5; }
.track span { position: absolute; inset: 0; display: grid; place-items: center; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
.answer-box { border: 1px solid #e5e7eb; border-radius: 4px; padding: 8px 12px 2px; margin-top: 8px; font-size: 17px; }
.answer-box h3 { margin: 0 0 8px; font-size: 16px; font-weight: 800; }
.answer-grid { display: grid; grid-template-columns: 1fr 1fr; }
.testing-container button { font-family: inherit; }
.answer-cell { display: flex; align-items: baseline; gap: 10px; min-height: 46px; margin: 0; padding: 10px 12px; border-top: 1px solid #eef0f3; cursor: pointer; }
.answer-cell:nth-child(odd) { border-right: 1px solid #eef0f3; }
.answer-cell.on { background: #f3f9ff; }
.answer-cell input { appearance: none; width: 16px; height: 16px; margin: 0; flex: none; border: 2px solid #9ca3af; border-radius: 50%; background: #fff; position: relative; top: 0.15em; }
.answer-cell input[type="checkbox"] { border-radius: 3px; }
.answer-cell input:checked { border-color: #2f9cf0; background: radial-gradient(circle, #2f9cf0 0 45%, #fff 48% 100%); }
.answer-copy { display: flex; flex: 1; min-width: 0; flex-wrap: wrap; gap: 4px 6px; align-items: baseline; justify-content: flex-start; font-size: 17px; font-weight: 700; line-height: 1.85; color: #111827; }
.answer-copy :deep(p),
.answer-copy :deep(span):not(.q-zoom-note),
.answer-copy :deep(div),
.answer-copy :deep(ruby) {
  font-size: inherit !important;
  font-weight: 700 !important;
}
.answer-copy .exam-html { flex: 0 1 auto; min-width: 0; }
.answer-copy .exam-html:empty { display: none; }
.answer-copy :deep(p) { margin: 0; line-height: 1.85; }
.answer-copy :deep(ruby) {
  display: inline-block;
  position: relative;
  vertical-align: baseline;
  line-height: 1;
  text-align: center;
  padding-top: 0.75em;
  white-space: nowrap;
}
.answer-copy :deep(rt) {
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  margin: 0;
  text-align: center;
  font-size: 0.55em;
  line-height: 1;
  color: #666;
  white-space: nowrap;
  pointer-events: none;
}
.essay :deep(textarea) { user-select: text; }
.exam-nav { display: flex; justify-content: center; gap: 10px; padding-top: 8px; }
.btn-back, .btn-next { display: inline-flex; align-items: center; gap: 4px; height: 34px; padding: 0 14px; border-radius: 4px; font-weight: 700; cursor: pointer; }
.btn-back { background: #fff; color: #2f9cf0; border: 1px solid #2f9cf0; }
.btn-next { background: #2f9cf0; color: #fff; border: 1px solid #2f9cf0; }
.btn-submit { background: #f5a30a; border-color: #f5a30a; }
.btn-submit:hover { background: #e09408; }
.btn-back:disabled, .btn-next:disabled { opacity: 0.45; cursor: default; }
.testing-container img, .testing-container audio { -webkit-user-drag: none; -webkit-touch-callout: none; }
.proctor-preview { position: fixed; right: 18px; bottom: 72px; z-index: 30; width: 168px; overflow: hidden; background: #0f172a; border-radius: 12px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28); touch-action: none; cursor: grab; }
.proctor-preview.is-collapsed { width: auto; border-radius: 999px; }
.proctor-preview.is-collapsed video { position: absolute; width: 160px; height: 120px; opacity: 0; pointer-events: none; }
.proctor-preview video { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; transform: scaleX(-1); background: #020617; pointer-events: none; }
.proctor-toggle { display: block; width: 100%; border: 0; background: transparent; color: #93c5fd; font-size: 12px; font-weight: 700; padding: 8px 12px; cursor: pointer; }
.proctor-preview.is-collapsed .proctor-toggle { color: #e2e8f0; }
.proctor-preview.is-warn .proctor-toggle { color: #fca5a5; }
.proctor-preview span { display: block; padding: 0 8px 8px; color: #e2e8f0; font-size: 12px; font-weight: 700; text-align: center; }
.shot-shield { display: flex; position: fixed; inset: 0; z-index: 40; align-items: center; justify-content: center; padding: 24px; background: #0f172a; opacity: 0; visibility: hidden; pointer-events: none; }
.shot-shield [data-shot-card] { display: none; }
.exam-lock { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px; background: #0f172a; }
.exam-lock-card { width: 100%; max-width: 460px; text-align: center; color: #e2e8f0; }
.exam-lock-card h2 { margin: 8px 0 12px; font-size: 26px; }
.exam-lock-count, .exam-lock-time { color: #fbbf24; font-weight: 700; }
.exam-lock-actions { display: flex; justify-content: center; gap: 12px; }
.mt-4 { margin-top: 16px; }
@media print {
  .testing-container, .shot-shield, .exam-lock { display: none !important; }
}
@media (max-width: 860px) {
  .mondai-slide-nav { display: flex; }
  .mondai-viewport { position: relative; display: block; gap: 0; overflow: hidden; }
  .mondai-ask { padding: 2px 2px 0; border: 0; border-radius: 0; background: transparent; transition: transform 0.32s ease; }
  .mondai-ask.on { position: relative; transform: translateX(0); border-color: transparent; }
  .mondai-ask.before, .mondai-ask.after { position: absolute; top: 0; left: 0; width: 100%; pointer-events: none; }
  .mondai-ask.before { transform: translateX(-100%); }
  .mondai-ask.after { transform: translateX(100%); }
  .exam-top { grid-template-columns: 1fr; gap: 8px; padding: 8px 12px; }
  .exam-top-meta, .exam-top-actions { grid-column: auto; justify-self: stretch; }
  .exam-top-meta { justify-content: space-between; gap: 8px 12px; white-space: normal; }
  .exam-top-actions { justify-content: space-between; }
  .exam-banner { flex-direction: column; align-items: flex-start; gap: 2px; font-size: 14px; padding: 8px 12px; }
  .exam-sections { overflow-x: auto; justify-content: flex-start; }
  .exam-tab { min-width: 0; flex: none; white-space: nowrap; padding: 10px 14px 6px; }
  .exam-body { flex-direction: column; }
  .exam-side { width: auto; max-height: 148px; margin: 8px 10px 0; }
  .exam-main { overflow: auto; min-height: 0; padding: 8px 12px 12px; }
  .q-panel { overflow: visible; flex: none; }
  .q-nav { grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); }
  .q-cluster { flex-direction: row; align-items: center; padding: 6px; }
  .q-cluster-nums { display: flex; gap: 6px; }
  .answer-grid { grid-template-columns: 1fr; }
  .answer-cell:nth-child(odd) { border-right: 0; }
  .exam-top, .exam-banner, .exam-sections, .exam-side { position: relative; z-index: 9; }
  .exam-nav { position: sticky; bottom: 0; z-index: 9; background: #fff; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
  .proctor-preview { width: 112px; right: 8px; bottom: calc(64px + env(safe-area-inset-bottom)); }
  .player { max-width: 100%; margin: 14px 0 8px; }
  .part-row { grid-template-columns: 110px 1fr; }
  .stat-box.triple { grid-template-columns: 1fr; }
  .intro, .empty { margin: 16px; }
}
@media (max-width: 640px) {
  .exam-top { display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 8px; min-height: 0; padding: max(4px, env(safe-area-inset-top)) 10px 4px; }
  .exam-top-meta, .exam-banner { display: none; }
  .exam-top-actions { flex: 1; width: auto; justify-content: space-between; }
  .exam-clock small { display: none; }
  .exam-clock svg { width: 18px; height: 18px; }
  .exam-clock strong { font-size: 16px; }
  .btn-end-practice, .btn-finish { min-width: 0; height: 32px; padding: 0 12px; font-size: 13px; }
  .exam-sections { scrollbar-width: none; }
  .exam-sections::-webkit-scrollbar { display: none; }
  .exam-tab { font-size: 12px; padding: 6px 10px 3px; }
  .exam-body { min-width: 0; }
  .exam-side { display: block; width: auto; max-width: 100%; min-width: 0; max-height: none; margin: 2px 8px 0; padding: 2px 4px 4px; overflow: hidden; }
  .exam-side h2 { display: none; }
  .q-sections { min-width: 0; }
  .q-section:not(.on) { display: none; }
  .q-section.on { min-width: 0; padding: 0; border: 0; background: transparent; }
  .q-section.on h3 { display: none; }
  .q-nav { display: flex; flex-wrap: nowrap; align-items: center; gap: 6px; width: 100%; min-width: 0; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; touch-action: pan-x; }
  .q-nav::-webkit-scrollbar { display: none; }
  .q-cluster { flex: 0 0 auto; flex-direction: row; align-items: center; gap: 4px; height: 36px; margin: 0; padding: 0 4px 0 8px; box-sizing: border-box; }
  .q-cluster-label { flex: none; font-size: 10px; line-height: 1; letter-spacing: 0.02em; white-space: nowrap; }
  .q-cluster-nums { display: flex; flex-wrap: nowrap; gap: 4px; }
  .q-num { flex: 0 0 32px; width: 32px; height: 32px; }
  .q-num.is-cluster { flex: 0 0 32px; width: 32px; height: 32px; }
  .mondai-answers .answer-grid { grid-template-columns: 1fr; }
  .exam-main { display: flex; flex-direction: column; overflow: hidden; padding: 0; scrollbar-width: none; }
  .exam-main::-webkit-scrollbar { display: none; }
  .q-panel { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 8px 28px 12px 10px; scrollbar-width: none; }
  .q-panel::-webkit-scrollbar { display: none; }
  .exam-main.is-mondai .q-panel { display: flex; flex-direction: column; overflow: hidden; padding-right: 8px; }
  .q-stem, .mondai-passage, .mondai-ask-text { font-size: 17px; }
  .answer-box, .answer-copy { font-size: 16px; }
  .q-image, .html :deep(img) { max-width: 100%; max-height: min(42dvh, 320px); }
  .objective-hint { max-width: 100%; }
  .objective-hint-body { padding: 0 10px 12px; }
  .objective-hint :deep(img) { width: auto !important; max-width: 100% !important; height: auto !important; max-height: 160px !important; }
  .q-option-image,
  .answer-copy :deep(img) { max-width: min(130px, 100%); max-height: 80px; }
  .answer-box { padding: 10px 10px 2px; }
  .answer-cell { min-height: 48px; }
  .exam-nav { position: static; flex: none; justify-content: stretch; gap: 8px; margin: 0; padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); border-top: 1px solid #e5e7eb; background: #fff; }
  .btn-back, .btn-next { flex: 1; justify-content: center; height: 42px; }
  .proctor-preview { width: 76px; top: auto; left: 8px; right: auto; bottom: calc(8px + env(safe-area-inset-bottom)); }
  .proctor-preview.is-collapsed { width: auto; }
  .exam-lock, .shot-shield { padding: 16px; }
  .exam-lock-card h2 { font-size: 22px; }
  .result-page { padding: 28px 16px 24px; }
  .stat-box strong { font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .blob, .ring, .confirm-card, .btn-confirm-start, .btn-confirm-back { animation: none; }
}
</style>
