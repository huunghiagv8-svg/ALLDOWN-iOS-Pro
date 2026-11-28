/**
 * ALLDOWN iOS Shortcut (.plist / .shortcut) & Scriptable Generator
 * Tạo cấu hình Apple Shortcuts chuẩn WFWorkflow để tải TikTok & Facebook từ Share Sheet iPhone
 * Author: Nghia MMO
 */

/**
 * Sinh file XML Property List (.plist) chuẩn của ứng dụng Phím tắt (Shortcuts) trên iOS
 * Hỗ trợ nhận URL từ Share Sheet (TikTok / Facebook) hoặc Clipboard -> Bóc tách link HD -> Lưu vào Album Ảnh (Photos)
 */
function generateAppleShortcutPlist(serverBaseUrl = 'https://www.tikwm.com') {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>WFWorkflowActions</key>
	<array>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.comment</string>
			<key>WFWorkflowActionParameters</key>
			<dict>
				<key>WFCommentActionText</key>
				<string>Nghĩa MMO ALLDOWNLOAD (Rebuild từ SnapVideo bởi Nghĩa MMO) - Tải Video TikTok Không Logo HD &amp; Facebook Reels/Watch về Album Ảnh iPhone</string>
			</dict>
		</dict>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.detect.link</string>
			<key>WFWorkflowActionParameters</key>
			<dict>
				<key>WFInput</key>
				<dict>
					<key>Value</key>
					<dict>
						<key>String</key>
						<string>￼</string>
						<key>attachmentsByRange</key>
						<dict>
							<key>{0, 1}</key>
							<dict>
								<key>Type</key>
								<string>ExtensionInput</string>
							</dict>
						</dict>
					</dict>
					<key>WFSerializationType</key>
					<string>WFTextTokenString</string>
				</dict>
			</dict>
		</dict>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.downloadurl</string>
			<key>WFWorkflowActionParameters</key>
			<dict>
				<key>WFHTTPBodyType</key>
				<string>Form</string>
				<key>WFHTTPMethod</key>
				<string>POST</string>
				<key>WFURL</key>
				<string>${serverBaseUrl}/api/</string>
			</dict>
		</dict>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.getvalueforkey</string>
			<key>WFWorkflowActionParameters</key>
			<dict>
				<key>WFDictionaryKey</key>
				<string>data.hdplay</string>
			</dict>
		</dict>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.downloadurl</string>
			<key>WFWorkflowActionParameters</key>
			<dict>
				<key>WFHTTPMethod</key>
				<string>GET</string>
			</dict>
		</dict>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.savetocameraroll</string>
			<key>WFWorkflowActionParameters</key>
			<dict/>
		</dict>
		<dict>
			<key>WFWorkflowActionIdentifier</key>
			<string>is.workflow.actions.notification</string>
			<key>WFWorkflowActionParameters</key>
			<dict>
				<key>WFNotificationActionBody</key>
				<string>Đã lưu video HD Không Logo vào Album Ảnh (Photos)!</string>
				<key>WFNotificationActionTitle</key>
				<string>Nghĩa MMO ALLDOWNLOAD</string>
			</dict>
		</dict>
	</array>
	<key>WFWorkflowClientVersion</key>
	<string>2302.0.4</string>
	<key>WFWorkflowHasOutputFallback</key>
	<false/>
	<key>WFWorkflowHasShortcutInputVariables</key>
	<true/>
	<key>WFWorkflowIcon</key>
	<dict>
		<key>WFWorkflowIconGlyphNumber</key>
		<integer>61440</integer>
		<key>WFWorkflowIconStartColor</key>
		<integer>4282601983</integer>
	</dict>
	<key>WFWorkflowImportQuestions</key>
	<array/>
	<key>WFWorkflowInputContentItemClasses</key>
	<array>
		<string>WFURLContentItem</string>
		<string>WFStringContentItem</string>
	</array>
	<key>WFWorkflowMinimumClientVersion</key>
	<integer>900</integer>
	<key>WFWorkflowTypes</key>
	<array>
		<string>ActionExtension</string>
		<string>NCWidget</string>
	</array>
</dict>
</plist>`;
}

/**
 * Sinh mã nguồn Scriptable iOS (Chạy 100% độc lập trên iPhone không cần Server PC)
 * Hỗ trợ cả TikTok (Full HD No Watermark) và Facebook (Reels / Watch HD)
 */
function generateScriptableCode() {
  return `// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-purple; icon-glyph: cloud-download-alt;
// share-sheet-inputs: url, plain-text;

/**
 * ============================================================================
 * Nghĩa MMO ALLDOWNLOAD - Standalone iPhone Downloader (TikTok & Facebook HD)
 * Chạy trực tiếp trên iPhone qua Share Sheet (Không cần bật máy tính)
 * Tác giả: Nghĩa MMO (Rebuild & Upgrade từ SnapVideo)
 * ============================================================================
 */

async function main() {
  // 1. Lấy link từ Share Sheet của TikTok / Facebook hoặc từ Clipboard iPhone
  let rawInput = args.urls && args.urls.length > 0 ? args.urls[0] : null;
  if (!rawInput && args.plainTexts && args.plainTexts.length > 0) {
    rawInput = args.plainTexts[0];
  }
  if (!rawInput) {
    rawInput = await Pasteboard.pasteString();
  }

  if (!rawInput) {
    const alert = new Alert();
    alert.title = "Nghĩa MMO ALLDOWNLOAD";
    alert.message = "Không tìm thấy link! Hãy bấm Chia sẻ (Share) từ TikTok/Facebook hoặc Sao chép liên kết trước.";
    alert.addAction("Đóng");
    await alert.presentAlert();
    return;
  }

  const urlMatch = rawInput.match(/https?:\\/\\/[^\\s"'<>]+/i);
  const targetUrl = urlMatch ? urlMatch[0] : rawInput.trim();
  const lower = targetUrl.toLowerCase();

  try {
    let videoUrl = null;
    let title = "Nghĩa MMO ALLDOWNLOAD Video";

    if (lower.includes("tiktok.com") || lower.includes("douyin.com")) {
      // Xử lý TikTok Không Logo HD qua TikWM API
      const req = new Request("https://www.tikwm.com/api/");
      req.method = "POST";
      req.headers = {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15"
      };
      req.body = "url=" + encodeURIComponent(targetUrl) + "&hd=1";
      const res = await req.loadJSON();

      if (res && res.code === 0 && res.data) {
        const d = res.data;
        title = d.title || "TikTok HD";
        const menu = new Alert();
        menu.title = "Nghĩa MMO ALLDOWNLOAD - TikTok";
        menu.message = title.slice(0, 80);
        menu.addAction("🎬 Tải Video Full HD (Không Logo)");
        menu.addAction("⚡ Tải Video SD (Nhanh - Không Logo)");
        menu.addAction("🎵 Tải Nhạc Nền MP3");
        menu.addCancelAction("Hủy");
        const choice = await menu.presentSheet();
        if (choice === -1) return;

        if (choice === 0) videoUrl = d.hdplay || d.play;
        else if (choice === 1) videoUrl = d.play || d.hdplay;
        else if (choice === 2) videoUrl = d.music;

        if (videoUrl && !videoUrl.startsWith("http")) {
          videoUrl = "https://www.tikwm.com" + videoUrl;
        }
      } else {
        throw new Error("Không bóc tách được link TikTok này.");
      }
    } else if (lower.includes("facebook.com") || lower.includes("fb.watch") || lower.includes("fb.com")) {
      // Xử lý Facebook Watch / Reels /share/r/ HD trực tiếp trên iPhone (Direct Sec-Fetch + Multi-API Fallback)
      let hdUrl = null;
      let sdUrl = null;

      try {
        const req = new Request(targetUrl);
        req.headers = {
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Sec-Fetch-Mode": "navigate",
          "Sec-Fetch-Dest": "document",
          "Sec-Fetch-Site": "none"
        };
        const html = await req.loadString();
        const decodeFb = (str) => str.replace(/\\\\u0025/g, "%").replace(/\\\\u0026/g, "&").replace(/\\\\\\//g, "/").replace(/&amp;/g, "&");
        const hdMatch = html.match(/"browser_native_hd_url"\\s*:\\s*"([^"]+)"/) || html.match(/"playable_url_quality_hd"\\s*:\\s*"([^"]+)"/);
        const sdMatch = html.match(/"browser_native_sd_url"\\s*:\\s*"([^"]+)"/) || html.match(/"playable_url"\\s*:\\s*"([^"]+)"/);
        hdUrl = hdMatch && hdMatch[1] !== "null" ? decodeFb(hdMatch[1]) : null;
        sdUrl = sdMatch && sdMatch[1] !== "null" ? decodeFb(sdMatch[1]) : null;
      } catch (e) {}

      if (!hdUrl && !sdUrl) {
        try {
          const apiReq = new Request("https://apis.davidcyriltech.my.id/facebook?url=" + encodeURIComponent(targetUrl));
          const apiJson = await apiReq.loadJSON();
          if (apiJson && apiJson.success && apiJson.result && apiJson.result.downloads) {
            hdUrl = apiJson.result.downloads.hd ? (apiJson.result.downloads.hd.url || apiJson.result.downloads.hd) : null;
            sdUrl = apiJson.result.downloads.sd ? (apiJson.result.downloads.sd.url || apiJson.result.downloads.sd) : null;
          }
        } catch (e) {}
      }

      if (!hdUrl && !sdUrl) {
        try {
          const apiReq2 = new Request("https://api.siputzx.my.id/api/d/facebook?url=" + encodeURIComponent(targetUrl));
          const apiJson2 = await apiReq2.loadJSON();
          const list = (apiJson2 && apiJson2.data && apiJson2.data.downloads) ? apiJson2.data.downloads : [];
          if (list.length > 0) {
            hdUrl = list[0].url;
            if (list.length > 1) sdUrl = list[1].url;
          }
        } catch (e) {}
      }

      if (!hdUrl && !sdUrl) {
        throw new Error("Video Facebook này ở chế độ Riêng tư hoặc không hợp lệ.");
      }

      const menu = new Alert();
      menu.title = "Nghĩa MMO ALLDOWNLOAD - Facebook";
      menu.message = "Chọn chất lượng video Facebook muốn lưu:";
      if (hdUrl) menu.addAction("🎬 Tải Facebook Full HD");
      if (sdUrl) menu.addAction("⚡ Tải Facebook SD (Nhẹ)");
      menu.addCancelAction("Hủy");
      const choice = await menu.presentSheet();
      if (choice === -1) return;

      videoUrl = (choice === 0 && hdUrl) ? hdUrl : (sdUrl || hdUrl);
    } else {
      throw new Error("Link không thuộc TikTok hoặc Facebook!");
    }

    if (videoUrl) {
      // Tải file nhị phân và lưu thẳng vào Album Ảnh (Photos) của iPhone
      const dlReq = new Request(videoUrl);
      const data = await dlReq.load();
      const tempPath = FileManager.local().joinPath(FileManager.local().temporaryDirectory(), "alldown_" + Date.now() + ".mp4");
      FileManager.local().write(tempPath, data);
      await Photos.saveVideo(tempPath);
      FileManager.local().remove(tempPath);

      const n = new Notification();
      n.title = "✅ Nghĩa MMO ALLDOWNLOAD Đã Lưu Thành Công!";
      n.body = "Video đã nằm trong ứng dụng Ảnh (Photos) trên iPhone của bạn.";
      await n.schedule();
    }
  } catch (e) {
    const errAlert = new Alert();
    errAlert.title = "⚠️ Lỗi tải video";
    errAlert.message = String(e.message || e);
    errAlert.addAction("OK");
    await errAlert.presentAlert();
  }
}

await main();
Script.complete();
`;
}

module.exports = {
  generateAppleShortcutPlist,
  generateScriptableCode
};

