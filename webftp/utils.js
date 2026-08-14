		var cur_file_id = 0;
		var last_upload_status = false;
		var xxkf_ftlObj=new Array();
		var xxkf_ie =  (document.all) ? true : false;
		var webftpEditorState = null;
		function escapeHtml(value) {
			return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
				return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character];
			});
		}
		function decodeEditorContent(content) {
			if (typeof content !== 'string') return content == null ? '' : String(content);
			try { return decodeURIComponent(content); }
			catch (e) { return content; }
		}
		function isEditorSaveSuccess(response) {
			var message = String(response == null ? '' : response).replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
			return !/(?:\u5931\u8d25|error|fail)/i.test(message) && (/(?:\u4fdd\u5b58|\u64cd\u4f5c|\u4fee\u6539)?\u6210\u529f/i.test(message) || /\b(?:success|ok)\b/i.test(message));
		}
		function setEditorStatus(message, color) {
			var status = jQuery('#webftp-editor-status');
			status.text(message || '');
			status.css('color', color || '#94a3b8');
		}
		function getEditorLanguage(filename) {
			var extension = String(filename || '').split('.').pop().toLowerCase();
			var languages = {
				js:'JavaScript', mjs:'JavaScript', cjs:'JavaScript', ts:'TypeScript', json:'JSON',
				php:'PHP', html:'HTML', htm:'HTML', xhtml:'HTML', xml:'XML', svg:'XML',
				css:'CSS', scss:'SCSS', less:'LESS', sql:'SQL', sh:'Shell', bash:'Shell', zsh:'Shell',
				py:'Python', rb:'Ruby', java:'Java', c:'C', h:'C', cpp:'C++', hpp:'C++',
				go:'Go', rs:'Rust', yml:'YAML', yaml:'YAML', ini:'INI', conf:'Config',
				md:'Markdown', txt:'Text', log:'Text'
			};
			return { extension:extension, label:languages[extension] || 'Text' };
		}
		function escapeEditorHtml(value) {
			return String(value == null ? '' : value).replace(/[&<>]/g, function (character) {
				return {'&':'&amp;', '<':'&lt;', '>':'&gt;'}[character];
			});
		}
		function createEditorToken(value, className) {
			return '<span class="webftp-token-' + className + '">' + escapeEditorHtml(value) + '</span>';
		}
		function highlightEditorCode(source, language) {
			var text = String(source == null ? '' : source);
			var extension = language && language.extension ? language.extension : '';
			var tokenPattern;
			if (/^(html|htm|xhtml|xml|svg)$/.test(extension)) {
				var htmlFragments = [];
				var htmlCursor = 0;
				text.replace(/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[\w:-]+(?:\s+[^<>]*?)?\/?\s*>/gi, function (token, offset) {
					htmlFragments.push(escapeEditorHtml(text.slice(htmlCursor, offset)));
					if (/^<!--/.test(token)) htmlFragments.push(createEditorToken(token, 'comment'));
					else if (/^<!doctype/i.test(token)) htmlFragments.push(createEditorToken(token, 'doctype'));
					else {
						var tagMatch = token.match(/^(<\/?)([\w:-]+)([\s\S]*?)(\/?>)$/);
						var attributes = tagMatch[3].replace(/([\w:-]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'=<>`]+)/g, function (match, name, equals, value) {
							return '<span class="webftp-token-attribute">' + escapeEditorHtml(name) + '</span>' + escapeEditorHtml(equals) + '<span class="webftp-token-string">' + escapeEditorHtml(value) + '</span>';
						});
						htmlFragments.push(escapeEditorHtml(tagMatch[1]) + '<span class="webftp-token-tag">' + escapeEditorHtml(tagMatch[2]) + '</span>' + attributes + escapeEditorHtml(tagMatch[4]));
					}
					htmlCursor = offset + token.length;
					return token;
				});
				htmlFragments.push(escapeEditorHtml(text.slice(htmlCursor)));
				return htmlFragments.join('');
			}
			if (/^(css|scss|less)$/.test(extension)) {
				tokenPattern = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|#[0-9a-fA-F]{3,8}\b|\b(?:@media|@import|@keyframes|from|to|important)\b|\b\d+(?:\.\d+)?(?:px|em|rem|vh|vw|%|s|ms|deg)?\b/g;
			} else if (/^(sql)$/.test(extension)) {
				tokenPattern = /--[^\n]*|\/\*[\s\S]*?\*\/|`(?:``|[^`])*`|(?:"(?:\\.|[^"\\])*"|'(?:''|[^'])*')|\b(?:select|from|where|insert|into|update|delete|create|alter|drop|table|join|left|right|inner|outer|on|as|and|or|not|null|values|set|order|by|group|limit|having|union|all|distinct)\b|\b\d+(?:\.\d+)?\b/gi;
			} else if (/^(sh|bash|zsh)$/.test(extension)) {
				tokenPattern = /#[^\n]*|(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(?:if|then|fi|for|in|do|done|while|case|esac|function|export|local|readonly|echo|printf|cd|exit)\b|\$[\w{][\w}]*|\b\d+(?:\.\d+)?\b/g;
			} else if (/^(ini|conf|yml|yaml)$/.test(extension)) {
				tokenPattern = /[#;][^\n]*|^\s*\[[^\]\n]+\]|(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|^\s*[\w.-]+(?=\s*[:=])|\b(?:true|false|null|yes|no|on|off)\b|\b\d+(?:\.\d+)?\b/gim;
			} else if (/^(md)$/.test(extension)) {
				tokenPattern = /^#{1,6}.*$|`[^`]*`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]*\)/gm;
			} else {
				tokenPattern = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(?:function|return|if|else|for|while|switch|case|break|continue|new|class|extends|import|from|export|default|const|let|var|async|await|try|catch|throw|public|private|protected|static|void|int|string|bool|true|false|null|undefined|echo|include|require|namespace|use|def|lambda|pass|and|or|not|in|is)\b|\b\d+(?:\.\d+)?\b/g;
			}
			var fragments = [];
			var cursor = 0;
			text.replace(tokenPattern, function (token, offset) {
				fragments.push(escapeEditorHtml(text.slice(cursor, offset)));
				var type = 'operator';
				if (/^(?:\/\*|\/\/|--|#|;)/.test(token)) type = 'comment';
				else if (/^(?:"|'|`)/.test(token)) type = 'string';
				else if (/^\d/.test(token)) type = 'number';
				else if (/^[\[{]/.test(token)) type = 'attribute';
				else type = 'keyword';
				fragments.push(createEditorToken(token, type));
				cursor = offset + token.length;
				return token;
			});
			fragments.push(escapeEditorHtml(text.slice(cursor)));
			return fragments.join('');
		}
		function updateEditorHighlight(state, immediate) {
			if (!state) return;
			if (state.highlightTimer) window.clearTimeout(state.highlightTimer);
			if (state.highlightFrame && window.cancelAnimationFrame) window.cancelAnimationFrame(state.highlightFrame);
			state.highlightTimer = null;
			state.highlightFrame = null;
			if (!state.highlight || state.plainText) return;
			var render = function () {
				state.highlightFrame = null;
				state.highlight.html(highlightEditorCode(state.editor.val(), state.language) + '\n');
				state.highlight.scrollTop(state.editor[0].scrollTop);
				state.highlight.scrollLeft(state.editor[0].scrollLeft);
				state.highlight.removeClass('is-hidden');
				state.editor.removeClass('webftp-editor-plain');
			};
			if (immediate) render();
			else {
				state.highlight.addClass('is-hidden');
				state.editor.addClass('webftp-editor-plain');
				state.highlightTimer = window.setTimeout(function () {
					state.highlightTimer = null;
					if (window.requestAnimationFrame) state.highlightFrame = window.requestAnimationFrame(render);
					else render();
				}, 90);
			}
		}
		function updateEditorPosition(state) {
			if (!state || !state.editor || !state.position) return;
			var element = state.editor[0];
			if (element.value.length > 100000) { state.position.text('大文件流畅模式'); return; }
			var beforeCaret = element.value.slice(0, element.selectionStart);
			var lastBreak = beforeCaret.lastIndexOf('\n');
			var line = 1;
			for (var index = beforeCaret.indexOf('\n'); index !== -1; index = beforeCaret.indexOf('\n', index + 1)) line++;
			state.position.text('Ln ' + line + ', Col ' + (beforeCaret.length - lastBreak));
		}
		function insertEditorTab(editor) {
			var element = editor[0];
			var start = element.selectionStart;
			var end = element.selectionEnd;
			var value = element.value;
			element.value = value.slice(0, start) + '  ' + value.slice(end);
			element.selectionStart = element.selectionEnd = start + 2;
			jQuery(element).trigger('input');
		}
		function hasUnsavedEditorChanges() {
			return !!(webftpEditorState && webftpEditorState.loaded && webftpEditorState.dirty && webftpEditorState.editor && webftpEditorState.editor.val() !== webftpEditorState.originalContent);
		}
		function closeEditor() {
			var state = webftpEditorState;
			if (!state || !state.dialog || state.saving) return;
			var close = function () { state.dialog.close(); };
			if (hasUnsavedEditorChanges()) showConfirm('文件尚未保存，确定要关闭编辑器吗？', close);
			else close();
		}
		window.addEventListener('beforeunload', function (event) {
			if (!hasUnsavedEditorChanges()) return;
			event.preventDefault();
			event.returnValue = '';
		});
		function UrlEncode(str) {
			return encodeURIComponent(String(str == null ? '' : str));
		}
		function editfrom(files)
		{
			var editurl = "?c=webftp&a=editfrom";
			var ext = files.split('.').pop().toLowerCase();
			var isImage = /^(png|jpg|jpeg|gif|webp|svg|ico|bmp)$/.test(ext);
			var language = getEditorLanguage(files);
			var msg = '<div class="webftp-editor" id="editfile">';
			msg += '<div class="webftp-editor-header">';
			msg += '<div class="webftp-editor-title"><i class="fas ' + (isImage ? 'fa-image' : 'fa-code') + '"></i><span class="webftp-editor-filename" title="' + escapeHtml(files) + '">' + escapeHtml(files) + '</span><span class="webftp-editor-language">' + escapeHtml(isImage ? 'IMAGE' : language.label) + '</span></div>';
			msg += '<div class="webftp-editor-actions">';
			if (!isImage) msg += '<button id="webftp-editor-save" class="btn btn-primary btn-sm" type="button" onclick="editsave()"><i class="fas fa-save"></i> 保存</button>';
			msg += '<button class="btn btn-secondary btn-sm" type="button" onclick="closeEditor()">关闭</button></div>';
			msg += '</div>';
			if (isImage) {
				msg += '<div class="webftp-editor-workspace" style="display:flex;align-items:center;justify-content:center;padding:20px;">';
				msg += '<img id="previewImage" src="" alt="loading..." style="max-width:100%;max-height:70vh;border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,0.3);">';
				msg += '</div>';
			} else {
				msg += '<div class="webftp-editor-workspace">';
				msg += '<pre id="webftp-editor-highlight" class="webftp-editor-highlight" aria-hidden="true">正在载入...</pre>';
				msg += '<textarea name="content" id="webftp-editor-content" class="webftp-editor-textarea" spellcheck="false" wrap="off" aria-label="文件内容">正在载入...</textarea>';
				msg += '</div>';
			}
			msg += '<div class="webftp-editor-footer"><div class="webftp-editor-footer-left"><span id="webftp-editor-status" class="webftp-editor-status">正在载入…</span><span id="webftp-editor-position"></span></div><div class="webftp-editor-footer-right"><span>' + (isImage ? '图片预览' : language.label) + '</span>' + (isImage ? '' : '<span class="webftp-editor-shortcut">Ctrl / Cmd + S 保存</span>') + '</div></div></div>';
			var dlog = new Dialog({title:'编辑 ' + files, className:'webftp-editor-dialog', width:'calc(100vw - 24px)', maxWidth:'1600px', height:'calc(100vh - 24px)', top:'0', padding:false, lock:true, hideTitle:true, onClose:function () { webftpEditorState = null; }});
			dlog.content(msg);
			if (isImage) {
				webftpEditorState = { dialog:dlog, loaded:false, saving:false };
				jQuery("#previewImage").attr('src', '?c=webftp&a=getfile&file=' + encodeURIComponent(files) + '&t=' + Date.now());
				return;
			}
			var div = jQuery("#editfile");
			var editor = div.find("#webftp-editor-content");
			var highlight = div.find("#webftp-editor-highlight");
			webftpEditorState = { dialog:dlog, editor:editor, highlight:highlight, position:div.find('#webftp-editor-position'), language:language, loaded:false, saving:false, dirty:false, originalContent:'', plainText:false, highlightTimer:null, highlightFrame:null };
			jq.ajax({url:editurl,type:'get',dataType:"json",data:{file:files},
				success:function(ret){
					if (!webftpEditorState || webftpEditorState.dialog !== dlog) return;
					if (ret['code'] != 200) { dlog.close(); showAlert(ret['msg'] ? ret['msg'] : '编辑文件异常'); return; }
					var filename = ret['filename'] || files;
					var charset = ret['charset'] || '';
					div.append(jq('<input>', {name:'charset', type:'hidden', id:'webftp-editor-charset', value:charset}));
					div.append(jq('<input>', {name:'filecwd', type:'hidden', id:'webftp-editor-filecwd', value:filename}));
					var content = decodeEditorContent(ret['content']);
					editor.val(content);
					webftpEditorState.loaded = true;
					webftpEditorState.originalContent = content;
					webftpEditorState.plainText = content.length > 300000;
					if (webftpEditorState.plainText) {
						editor.addClass('webftp-editor-plain');
						highlight.addClass('is-hidden');
						setEditorStatus('已载入（大文件已关闭高亮以保证流畅）');
					} else {
						updateEditorHighlight(webftpEditorState, true);
						setEditorStatus('已载入');
					}
					updateEditorPosition(webftpEditorState);
					editor.focus();
					editor.on('input', function () {
						if (!webftpEditorState || !webftpEditorState.loaded) return;
						webftpEditorState.dirty = true;
						if (!webftpEditorState.plainText && editor.val().length > 300000) {
							webftpEditorState.plainText = true;
							editor.addClass('webftp-editor-plain');
							highlight.addClass('is-hidden');
							updateEditorHighlight(webftpEditorState, false);
							setEditorStatus('大文件已关闭高亮以保证流畅');
						} else updateEditorHighlight(webftpEditorState, false);
						updateEditorPosition(webftpEditorState);
						if (!webftpEditorState.plainText) setEditorStatus('未保存的更改', '#fbbf24');
					}).on('keydown', function (event) {
						if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 's') { event.preventDefault(); editsave(); }
						else if (event.key === 'Tab') { event.preventDefault(); insertEditorTab(editor); }
					}).on('keyup click select', function () {
						updateEditorPosition(webftpEditorState);
					}).on('scroll', function () {
						if (!webftpEditorState || !webftpEditorState.highlight || webftpEditorState.plainText) return;
						webftpEditorState.highlight.scrollTop(editor[0].scrollTop);
						webftpEditorState.highlight.scrollLeft(editor[0].scrollLeft);
					});
				},
				error:function(e) { dlog.close(); showAlert(e.responseText || '读取文件失败，请稍后重试'); }
			});
		}
		function editsave()
		{
			var state = webftpEditorState;
			if (!state || !state.loaded || state.saving) return;
			var content = state.editor.val();
			var charset = jq("#webftp-editor-charset").val();
			var filename = jq("#webftp-editor-filecwd").val();
			var editurl = "?c=webftp&a=editsave";
			state.saving = true;
			jq("#webftp-editor-save").prop('disabled', true).text('保存中…');
			setEditorStatus('正在保存…');
			jq.ajax({url:editurl,type:'post',dataType:'text',data:{content:content, charset:charset, filename:filename},
				success:function(data){
					if (isEditorSaveSuccess(data)) {
						state.originalContent = content;
						state.dirty = state.editor.val() !== content;
						setEditorStatus(state.dirty ? '保存后仍有未保存的更改' : '已保存', state.dirty ? '#fbbf24' : '#86efac');
					} else {
						setEditorStatus('保存未确认，请检查提示', '#fbbf24');
						showAlert(data || '保存失败，请稍后重试');
					}
				},
				error:function(xhr) { setEditorStatus('保存失败', '#fca5a5'); showAlert(xhr.responseText || '保存失败，请稍后重试'); },
				complete:function() { state.saving = false; jq("#webftp-editor-save").prop('disabled', false).text('保存'); }
			});
		}
		function addwget(dir)
		{
			var msg = '<div id="wget" style="min-width:520px;">';
			msg += '<form name="wget" action="?c=shell&a=wget" method="post" target="_blank">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">下载地址</label><input name="url" id="wgeturl" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">存放文件名</label><input name="filename" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#6e6e73;margin-bottom:14px;"><input name="-c" type="checkbox" value="1"> 断点续传</label>';
			msg += '<input name="dir" id="wgetdir" type="hidden">';
			msg += '<div style="display:flex;justify-content:center;"><input type="submit" value="提交" class="btn btn-primary"></div>';
			msg += '</form></div>';
			var dlog = Dialog({title:'下载文件', lock:true});
			dlog.content(msg);
			document.getElementById('wgetdir').value= cwd;
			document.getElementById('wgeturl').focus();
		}
		function mkdir()
		{
			var msg = '<form name="mkdir" onSubmit="return addmkdir()" style="min-width:360px;">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">目录名</label><input name="dir" id="mkdirvalue" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="display:flex;justify-content:center;"><input value="确定" class="btn btn-primary" onClick="addmkdir()" type="button"></div>';
			msg += '</form>';
			var dlog = Dialog({title:'创建目录', lock:true});
			dlog.content(msg);
			document.getElementById('mkdirvalue').focus();
		}
		function addmkdir()
		{
			var dirvalue = document.getElementById('mkdirvalue').value;
			if (dirvalue == '') { showAlert("目录名称不能为空"); return; }
			window.location = '?c=webftp&a=mkdir&dir=' + UrlEncode(dirvalue);
		}
		function addrename(oldfile)
		{
			var newfile = document.getElementById('renamefile').value;
			window.location = '?c=webftp&a=rename&oldname=' + UrlEncode(oldfile) + '&newname=' + UrlEncode(newfile);
			return false;
		}
		function rename(file)
		{
			var msg = '<form name="rename" action="javascript:addrename(\'' + file + '\')" style="min-width:420px;">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">新文件名</label><input name="newname" id="renamefile" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="display:flex;justify-content:center;"><input value="确定" class="btn btn-primary" onClick="addrename(\'' + file + '\')" type="button"></div>';
			msg += '</form>';
			var dlog = Dialog({title:'', content:msg, lock:true});
			dlog.title('重命名文件' + file);
			document.getElementById('renamefile').focus();
			document.getElementById('renamefile').value = file;
			jQuery('#renamefile').css('width','100%');
		}
		function show_upload_msg()
		{
			var msg = "<div style='min-width:420px;line-height:1.8;color:#374151;'><div style='font-size:14px;font-weight:600;margin-bottom:8px;'>上传说明</div><div style='color:#6b7280;'>可将多个文件或目录压缩成 zip 或 7z 格式（rar 不支持）上传；上传后文件后面会自动显示解压按钮。</div></div>";
			Dialog({content:msg, title:'小纸条'});
		}
		function upload()
		{
			var msg = '<div id="upload" style="min-width:520px;">';
			msg += '<form name="upform" enctype="multipart/form-data" action="?c=webftp&a=upsave" method="post">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">本地文件</label><input name="myfile" type="file" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">';
			msg += '<input value="上传" class="btn btn-primary" type="submit">';
			msg += '<input value="清空" class="btn btn-secondary" type="reset">';
			msg += '<input value="上传说明" class="btn btn-secondary" type="button" onclick="show_upload_msg()">';
			msg += '</div>';
			msg += '</form></div>';
			var dlog = Dialog({title:'上传文件', lock:true});
			dlog.content(msg);
		}
		function addzipfile() {
			var filename = document.getElementById('compressdst').value;
			if (filename == '') { showAlert("压缩文件名不能为空"); return; }
			var url = '', aa = document.getElementsByName('files[]');
			for ( var i = 0; i < aa.length; i++) { if (aa[i].checked) url += '&files[]=' + UrlEncode(decodeFileValue(aa[i].value)); }
			if (url == '') { showAlert('请选择你要操作的文件'); return; }
			var password = document.getElementById('compresspassword').value;
			ajax_open_url('?c=webftp&a=compress&password=' + password + '&dst=' + UrlEncode(filename) + url, zipop_result);
			return false;
		}
		function compress()
		{
			var last_file = '', aa = document.getElementsByName('files[]');
			for ( var i = 0; i < aa.length; i++) { if (aa[i].checked) last_file = decodeFileValue(aa[i].value); }
			if (last_file == '') { showAlert('请选择你要操作的文件'); return; }
			var zipfilename = last_file + '.zip';
			var msg = '<form name="compress" action="javascript:addzipfile()" style="min-width:460px;">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">输出文件</label><input name="dst" id="compressdst" value="' + zipfilename + '" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">密码</label><input name="password" id="compresspassword" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="display:flex;justify-content:center;"><input value="压缩" class="btn btn-primary" onClick="addzipfile()" type="button"></div>';
			msg += '</form>';
			Dialog({title:'压缩文件', content:msg, lock:true});
			document.getElementById('compresspassword').focus();
			jQuery('#compressdst').css('width','100%');
		}
		function decompress(file)
		{
			var msg = '<form name="decompress" onSubmit="return addunzipfile(\'' + file + '\')" style="min-width:460px;">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">解压目录</label><input name="dst" id="decompressdst" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">密码</label><input name="password" id="decompresspassword" placeholder="没有请留空" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="display:flex;justify-content:center;"><input value="解压" class="btn btn-primary" onClick="addunzipfile(\'' + file + '\')" type="button"></div>';
			msg += '</form>';
			Dialog({title:'解压文件', content:msg, lock:true});
			document.getElementById('decompressdst').value = cwd ? cwd : '/';
			document.getElementById('decompresspassword').focus();
			jQuery('#decompressdst').css('width','100%');
		}
		function addunzipfile(file)
		{
			var password = document.getElementById('decompresspassword').value;
			var dst = document.getElementById('decompressdst').value;
			ajax_open_url('?c=webftp&a=decompress&password=' + password + '&files[]=' + UrlEncode(file) + '&dst=' + UrlEncode(dst), zipop_result);
			return false;
		}
		function file_access(file,is_dir,action)
		{
			var msg = '<form name="file_access_form" action="?c=webftp&a=fileaccess" method="post" style="min-width:520px;">';
			msg += '<input type="hidden" name="file" id="accessfile">';
			msg += '<input type="hidden" name="is_dir" id="is_dir">';
			msg += '<div style="display:flex;flex-direction:column;gap:10px;color:#374151;font-size:14px;">';
			msg += '<label style="display:flex;align-items:center;gap:8px;"><input type="radio" name="action" id="clear" value="clear"> 清除</label>';
			msg += '<label style="display:flex;align-items:center;gap:8px;"><input type="radio" name="action" id="deny" value="deny"> 锁定</label>';
			msg += '<label style="display:flex;align-items:center;gap:8px;"><input type="radio" name="action" id="static" value="static"> 静态</label>';
			msg += '<div><label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><input type="radio" name="action" id="auth" value="auth"> HTTP认证（允许用户，正则）</label><input name="auth_user" onclick="document.getElementById(\'auth\').checked=true" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div><label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><input type="radio" name="action" id="ip" value="ip"> 允许IP段（cidr格式，多个由,分开）</label><input size="32" name="ip" onclick="document.getElementById(\'ip\').checked=true" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '</div>';
			msg += '<div style="display:flex;justify-content:center;margin-top:16px;"><input type="submit" value="设置" class="btn btn-primary"></div>';
			msg += '</form>';
			Dialog({title:'设置文件或目录属性', content:msg, lock:true});
			document.getElementById('accessfile').value = file;
			document.getElementById('is_dir').value = is_dir;
			document.getElementById('auth').value = "";
			if (action=='') document.getElementById('clear').checked = true;
			else if (action=='deny') document.getElementById('deny').checked = true;
			else if (action=='static') document.getElementById('static').checked = true;
			else if (action.substr(0,5)=='auth:') { document.getElementById('auth').checked = true; document.forms.file_access_form.auth_user.value = action.substr(5); }
			else if (action.substr(0,3)=='ip:') { document.getElementById('ip').checked = true; document.forms.file_access_form.ip.value = action.substr(3); }
		}
		function mysqldumpin(file)
		{
			var msg = '<form name="mysqldumpin" action="?c=shell&a=mysqldumpin" method="post" target="_blank" style="min-width:420px;">';
			msg += '<input name="file" id="mysqldumpinfile" type="hidden">';
			msg += '<div style="margin-bottom:14px;"><label style="display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;">数据库密码</label><input name="passwd" id="mysqldumpinpasswd" style="width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;"></div>';
			msg += '<div style="display:flex;justify-content:center;"><input type="submit" value="导入" class="btn btn-primary"></div>';
			msg += '</form>';
			Dialog({title:'导入数据库', content:msg, lock:true});
			document.getElementById('mysqldumpinfile').value = file;
			document.getElementById('mysqldumpinpasswd').focus();
		}
		function restoreweb(file)
		{
			var msg = '<form name="restoreweb" action="?c=shell&a=restoreweb" method="post" target="_blank" style="min-width:460px;">';
			msg += "<input name='file' id='restorewebfile' type='hidden'>";
			msg += "<div style='margin-bottom:12px;padding:12px 14px;border-radius:12px;background:#fff7ed;color:#9a3412;border:1px solid #fed7aa;'>这将导致您现在的数据丢失，请谨慎操作。</div>";
			msg += "<div style='margin-bottom:14px;'><label style='display:block;font-size:13px;font-weight:600;color:#6e6e73;margin-bottom:6px;'>解压密码（如无则留空）</label><input name='password' style='width:100%;padding:10px 12px;border:1px solid #e8eaed;border-radius:10px;outline:none;background:#f8fafc;'></div>";
			msg += "<label style='display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#6e6e73;margin-bottom:14px;'><input name='coverfile' type='checkbox' value='1'> 覆盖文件</label>";
			msg += "<div style='display:flex;justify-content:center;'><input type='submit' value='恢复' class='btn btn-danger'></div></form>";
			Dialog({title:'恢复网站文件', content:msg, lock:true});
			document.getElementById('restorewebfile').value = file;
		}
		function addmysqldumpin(sta,file,mysqlpasswd)
		{
			if(sta=='off') show_div('mysqldumpin', false);
			return false;
		}
		function rmfile(file)
		{
			showConfirm('你真得要删除该文件或目录吗?', function() { window.location = '?c=webftp&a=rm&files[]=' + UrlEncode(file); });
		}
		function zipop_result()
		{
			if (xmlhttp.readyState == 4) {
				try {
					if (xmlhttp.status == 200) {
						var dataArray = xmlhttp.responseXML.getElementsByTagName('result');
						var code = dataArray[0].getAttribute('code');
						var dlog = Dialog({title:'执行结果'});
						if (code == 200) { dlog.content('<div style="min-width:260px;color:#166534;">操作成功，正在刷新列表…</div>'); dlog.time(1); refresh(); }
						else { dlog.content('<div style="min-width:260px;color:#b91c1c;">操作失败</div>'); dlog.time(2); }
					}
				} catch (e) { showAlert(xmlhttp.responseText); }
			}
		}
		function opfile_result() {
			if (xmlhttp.readyState == 4) {
				try {
					if (xmlhttp.status == 200) {
						var dataArray = xmlhttp.responseXML.getElementsByTagName('result');
						var code = dataArray[0].getAttribute('code');
						var dlog = Dialog({title:'执行结果'});
						if (code == 200) dlog.content('<div style="min-width:280px;color:#166534;">操作成功，请选择相应目录后点粘贴完成操作！</div>');
						else dlog.content('<div style="min-width:280px;color:#b91c1c;">操作失败</div>');
						dlog.time(2);
					}
				} catch (e) { showAlert(xmlhttp.responseText); }
			}
		}
		function getfile(file, dir) { window.location = '?c=webftp&a=getfile&dir=' + dir + '&file=' + UrlEncode(file); }
		function cutfile(file) { ajax_open_url('?c=webftp&a=cut&files[]=' + UrlEncode(file), opfile_result); }
		function copyfile(file) { ajax_open_url('?c=webftp&a=copy&files[]=' + UrlEncode(file), opfile_result); }
		function selectAll() { var aa = document.getElementsByName('files[]'); for ( var i = 0; i < aa.length; i++) aa[i].checked = true; }
		function reversSelectAll() { var aa = document.getElementsByName('files[]'); for ( var i = 0; i < aa.length; i++) aa[i].checked = !aa[i].checked; }
		function operator_all(op)
		{
			var url = get_file_selected();
			if (url == '') { var dlog = Dialog({title:'提示'}); dlog.content('没有选择目录或文件'); dlog.time(2); return; }
			window.location = '?c=webftp&a=' + op + url;
		}
		function readonly(ro)
		{
			var url = get_file_selected();
			if (url == '') { var dlog = Dialog({title:'提示'}); dlog.content('没有选择目录或文件'); dlog.time(2); return; }
			window.location = '?c=webftp&ro=' + ro + '&a=readonly' + url;
		}
		function rmall() { showConfirm('确定要删除选定的文件或目录吗?', function() { operator_all('rm'); }); }
		function get_file_selected() { var url = '', aa = document.getElementsByName('files[]'); for ( var i = 0; i < aa.length; i++) if (aa[i].checked) url += '&files[]=' + aa[i].value; return url; }
		function cutall() { var url = get_file_selected(); if (url == '') { var dlog = Dialog({title:'提示'}); dlog.content('没有选择目录或文件'); dlog.time(2); return; } ajax_open_url('?c=webftp&a=cut' + url, opfile_result); }
		function copyall() { var url = get_file_selected(); if (url == '') { var dlog = Dialog({title:'提示'}); dlog.content('没有选择目录或文件'); dlog.time(2); return; } ajax_open_url('?c=webftp&a=copy' + url, opfile_result); }
		function parseall() { window.location = '?c=webftp&a=parse'; }
		function keypress(evt) { evt = evt ? evt : (window.event ? window.event : null); var keyCode = evt.keyCode; if (window.event) { if (keyCode == 22) parseall(); else if (keyCode == 24) cutall(); } }
		function keyup(evt) { evt = evt ? evt : (window.event ? window.event : null); var keyCode = evt.keyCode; if (keyCode == 67) copyall(); if (window.event == null) { if (keyCode == 88) cutall(); else if (keyCode == 86) parseall(); } }
		function refresh() { window.location = '?c=webftp&a=index'; }
		var xxkf_oncaptured = false;
		var xxkf_moved=false;
		function xxkf_JSFX_FloatTopDiv(layer_obj,startX,startY)
		{
		        function xxkf_ml(el) { el.sP=function(x,y){ this.style.left=x+'px'; this.style.top=y+'px'; }; el.x=startX; el.y=startY; return el; }
		        window.xxkf_stayTopleft=function()
		        {
				var pY=0,pX=0;
				if(!xxkf_oncaptured){
					if(xxkf_ie){ if(document.documentElement&&document.documentElement.scrollTop) { pY=document.documentElement.scrollTop; pX=document.documentElement.scrollLeft; } else if(document.body) { pY=document.body.scrollTop; pX=document.body.scrollLeft; } }
					else { pY = pageYOffset; pX = pageXOffset; }
					var total_x=0,total_y=0;
					if(xxkf_ie){ if(document.documentElement&&document.documentElement.clientWidth) { total_x=document.documentElement.clientWidth; total_y=document.documentElement.clientHeight; } else if(document.body) { total_x=document.body.clientWidth; total_y=document.body.clientHeight; } }
					else { total_x=window.innerWidth-15; total_y=window.innerHeight; }
					for(var i=0;i<xxkf_ftlObj.length;i++){
						var x=xxkf_ftlObj[i].x,y=xxkf_ftlObj[i].y;
						if(x<0 && !xxkf_moved) x+=(total_x-xxkf_ftlObj[i].offsetWidth);
						if(y<0 && !xxkf_moved) y+=(total_y-xxkf_ftlObj[i].offsetHeight);
						if(x<0) x=0; if(y<0) y=0;
						if(x>total_x-xxkf_ftlObj[i].offsetWidth) x=total_x-xxkf_ftlObj[i].offsetWidth;
						if(y>total_y-xxkf_ftlObj[i].offsetHeight) y=total_y-xxkf_ftlObj[i].offsetHeight;
						xxkf_ftlObj[i].sP(pX+x,pY+y);
					}
				}
				setTimeout("xxkf_stayTopleft()", 500);
		        };
		        xxkf_ftlObj.push(xxkf_ml(layer_obj));
		        xxkf_stayTopleft();
		}
