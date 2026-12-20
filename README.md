# AE Camera Keys

**박자에 맞춰 카메라를 움직이는 After Effects 한글 패널**

**1.0.0 Beta** · Windows에서 After Effects 2027로 테스트 · 외부 플러그인 없이 JSX 한 파일로 실행

[베타 다운로드](https://github.com/wa13sans/ae-camera-keys/releases/tag/v1.0.0-beta) · [단일 JSX 원본](https://raw.githubusercontent.com/wa13sans/ae-camera-keys/v1.0.0-beta/AE_Camera_Keys.jsx) · [무료 사용 조건](LICENSE)

길이와 이동 거리를 정하고 **전진 +Z**를 누르면 현재 위치와 도착 위치에 키가 생깁니다. 다음 버튼을 누르면 방금 끝난 프레임에서 다음 동작이 시작됩니다. 키는 일반 After Effects 키프레임이라 패널을 닫은 뒤에도 수정할 수 있습니다.

## 첫 30초

1. [Releases](https://github.com/wa13sans/ae-camera-keys/releases/tag/v1.0.0-beta)에서 **AE_Camera_Keys.jsx**를 받습니다. ZIP을 받았다면 압축을 먼저 풉니다.
2. After Effects에서 **File > Scripts > Run Script File…**을 누르고 JSX를 엽니다.
3. 1920 × 1080, 30 fps, 5초짜리 컴포지션을 하나 만듭니다. 텍스트를 중앙에 놓고 Timeline에서 해당 레이어의 **3D Layer** 큐브를 켭니다. 스위치가 보이지 않으면 `F4`를 눌러 보세요.
4. Composition 뷰를 **Active Camera**로 맞춥니다. 맨 처음 프레임에서 **카메라 만들기**를 누릅니다. 카메라가 있다면 기존 활성 카메라를 사용합니다.
5. **120 BPM → 1 박 → 박자 → f**를 설정합니다. 길이가 **15 f**로 바뀝니다. 거리 **200 px**, 이징 **부드럽게**로 두고 **전진 +Z**를 누릅니다.
6. 카메라 레이어를 선택하고 `U`를 누르면 **Position**의 두 키를 확인할 수 있습니다. `Home`으로 처음에 돌아가 스페이스바로 재생하세요. 한 단계 취소는 Windows `Ctrl+Z`, macOS `Cmd+Z`입니다.

### 120 BPM 타이포그래피 예제

30 fps에서 아래 버튼을 순서대로 누릅니다. **적용 후 끝 프레임으로 이동**을 켜 두세요.

| 구간 | 누를 버튼 | 설정 | 화면에서 보이는 변화 |
| --- | --- | --- | --- |
| 0 → 15 f | 전진 +Z | 200 px · 부드럽게 | 글자가 다가옵니다. |
| 15 → 30 f | 우 → | 100 px · 강하게 | 카메라가 오른쪽으로 움직이며 글자가 왼쪽으로 밀립니다. |
| 30 → 45 f | 회전 ＋ | 5° · 부드럽게 | 화면이 살짝 기웁니다. |
| 45 → 60 f | 줌 인 | 15% · 부드럽게 | 위치는 그대로 두고 글자를 확대합니다. |

**전진과 회전을 동시에** 넣으려면 자동 이동을 끄고 같은 프레임에서 **전진 +Z**와 **회전 ＋**를 한 번씩 누르세요. 두 동작은 서로 다른 속성을 씁니다. 전진과 오른쪽 이동은 같은 Position을 사용하므로 동시에 추가할 수 없습니다.

## 버튼과 키프레임

| 기능 | 기록하는 속성 또는 동작 |
| --- | --- |
| 카메라 만들기 | 카메라가 없는 컴포지션에 중앙을 향하는 One-Node 카메라를 만듭니다. |
| 현재 구도 키 | Position, 투 노드의 Point of Interest, Z Rotation, Zoom의 현재 값을 한 시점에 기록합니다. X/Y Rotation과 Orientation은 포함하지 않습니다. |
| 전진·후진·좌우·상하 | Position의 Z·X·Y에 거리만큼 더하거나 뺍니다. Two-Node의 Point of Interest도 똑같이 옮겨 시선 방향을 유지합니다. |
| 회전 − / ＋ | Z Rotation으로 카메라를 기울입니다. |
| 줌 인 / 아웃 | Camera Options > Zoom을 배율로 조절합니다. 15% 인은 ×1.15, 아웃은 ÷1.15라서 왕복하면 원래 값으로 돌아옵니다. |
| 박자 → f | BPM과 ½·1·2·4박 중 하나를 선택한 후 누릅니다. 음악 분석 없이 `fps × 60 × 박 수 ÷ BPM`을 가장 가까운 정수 프레임으로 반올림합니다. |

- **직선 경로와 속도** · 공간 핸들을 직선으로 두고 시간 이징을 따로 적용합니다. **부드럽게**는 Influence 55%, **강하게**는 80%, **Easy Ease**는 약 33.33%이며 양 끝 속도는 0입니다. **Linear**는 일정한 속도입니다. Graph Editor의 **Edit Speed Graph**에서 속도를 다듬을 수 있습니다.
- **전진과 줌 인** · 전진은 카메라 위치가 달라져 서로 다른 깊이의 레이어 사이에 시차가 생깁니다. 줌 인은 렌즈 배율만 바뀝니다. 전진을 많이 반복해 피사체를 지나치면 뒤로 이동하거나 거리를 줄이세요.
- **좌표계** · 버튼은 카메라 레이어의 Position 축을 기준으로 작동합니다. 부모가 있으면 부모 좌표계가 기준입니다. 이미 회전한 카메라의 렌즈 방향과 +Z가 다를 수 있습니다.
- **박자 오차** · 23.976 fps처럼 한 박이 정수 프레임으로 떨어지지 않으면 반복할수록 오차가 누적될 수 있습니다. 긴 구간에서는 4박 단위로 계산하고 음악 마커와 맞춰 주세요.

## 기존 작업 보호

- 바꾸려는 속성에 재생 헤드 이후 키가 하나라도 있으면 멈춥니다. 마지막 키 시점 또는 그 뒤에서 실행하세요. 시작점에 키가 있으면 값을 재사용하고 새 구간 쪽 핸들을 조절합니다. 수동으로 만든 곡선은 연결부 모양을 확인하세요.
- 잠긴 카메라, 비활성 카메라 선택, 해당 속성의 활성 Expression, 분리된 Position(Separate Dimensions), 카메라 전환 및 끝 범위를 확인합니다. 다른 카메라나 부모, 회전 속성의 기존 애니메이션은 화면에 영향을 줄 수 있습니다.
- 2D 레이어는 자동으로 3D로 바꾸지 않습니다. 화면이 그대로라면 **큐브 스위치 → Active Camera → 카메라 레이어의 눈 아이콘과 재생 범위** 순으로 확인하세요.
- 베타 버전입니다. 복잡한 리그나 중요한 작업에서는 컴포지션 사본으로 먼저 시험하세요.

## Window 메뉴에 고정하기

JSX를 사용하는 버전의 `Scripts/ScriptUI Panels` 폴더에 복사한 뒤 After Effects를 다시 실행하고 **Window > AE_Camera_Keys.jsx**를 엽니다. 패널 탭을 드래그해 원하는 위치에 도킹하세요.

- Windows 예시 `C:\Program Files\Adobe\Adobe After Effects 2027\Support Files\Scripts\ScriptUI Panels\`
- macOS 예시 `/Applications/Adobe After Effects 2027/Scripts/ScriptUI Panels/`

일반 실행에는 파일·네트워크 쓰기 권한이 필요하지 않습니다. [Adobe의 스크립트 실행 안내](https://helpx.adobe.com/after-effects/using/scripts.html)를 참고하세요.

## 설계 배경과 검증

[Adobe 커뮤니티의 카메라 조작 사례](https://community.adobe.com/questions-529/help-with-3d-and-camera-how-to-position-the-camera-and-point-of-interest-not-behaving-57201)와 [Adobe의 One-Node 및 Two-Node 설명](https://helpx.adobe.com/ph_fil/after-effects/desktop/work-with-layers/camera-layer/cameras-lights-points-interest.html)을 참고해 두 노드의 이동을 묶었습니다. [방향 전환 시 경로가 휘는 사용자 사례](https://www.reddit.com/r/AfterEffects/comments/t7dxay/)를 참고해 직선 이동과 시간 이징을 분리했습니다.

Windows의 After Effects 2027(27.0.1)에서 플로팅 패널과 실제 속성값을 [통합 테스트](tests/ae-smoke.jsx)로 확인했습니다. macOS, 다른 버전, 도킹 상태 및 최종 렌더링은 미검증입니다. 테스트는 비어 있는 새 프로젝트에서만 실행하며 결과를 기록할 때만 파일 쓰기 권한을 사용합니다.

## 사용 조건

개인·교육·상업 프로젝트에서 무료로 사용할 수 있고 **완성한 MV·BGA의 유료 납품도 가능합니다**. 저작권과 라이선스를 유지한 원본만 무료로 재배포할 수 있습니다. 허가 없는 개인용 수정, 변형본 제작·배포, 스크립트 판매·유료 번들 제공은 금지합니다. [라이선스 전문](LICENSE)은 JSX에도 포함됩니다. [GitHub 약관에 따른 공개 저장소 열람과 포크](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)는 유지됩니다.
