/************************************************
 * cmnCkEditor.js
 * Created at 2021. 12. 12. 오후 3:52:13.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

var mbLoaded = false;
var moEditor;

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    var scripts = document.head.querySelectorAll("script");
    for (var idx = 0; idx < scripts.length; idx++) {
        var item = scripts.item(idx);
        if (item.src.indexOf("ckeditor") != -1) {
            mbLoaded = true;
            break;
        }
    }
    
    if (mbLoaded) {
        return;
    }
    
    cpr.core.ResourceLoader.loadScript("thirdparty/ckeditor_4.20.0/ckeditor.js").then(function(input) {
        mbLoaded = true;
        app.lookup("shlCkEditor").redraw();
    });
    
}

/*
 * 쉘에서 init 이벤트 발생 시 호출.
 */
function onShlCkEditorInit( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type cpr.controls.UIControlShell
     */
    var shlCkEditor = e.control;
    
    var _app = e.control.getAppInstance();
    var voMenuInfo = util.Auth.getMenuInfo(_app);
    var vsAppId = ""; // 앱 ID
    var vsMenuNo = ""; // 메뉴 NO
    
    if (voMenuInfo != null && voMenuInfo.size() > 0) {
        
        vsAppId = voMenuInfo.get("URL_ADDR"); // 앱 ID
        vsMenuNo = voMenuInfo.get("MENU_NO"); // 메뉴 NO
        
        //submit.setHeader("_AUTH_APP_ID", vsAppId); //sysLog 적용을 위한 hearder 앱 ID 추가  
        //submit.addParameter("_AUTH_APP_ID", vsAppId);
        //submit.addParameter("_AUTH_MENU_NO", vsMenuNo);
        //console.log("#### vsAppId", vsAppId);
        //console.log("#### vsMenuNo", vsMenuNo);
    }
    
    if (e.content) {
        try {
            if (e.content.firstChild) {
                if (e.content.firstChild.id == "CkEditor" + "_" + vsMenuNo) {
                    e.preventDefault();
                }
            }
        } catch (error) {
            
        }
    }
}

var msValNo = null;
/*
 * 쉘에서 load 이벤트 발생 시 호출.
 */
function onShlCkEditorLoad( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type cpr.controls.UIControlShell
     */
    var shlCkEditor = e.control;
    var content = e.content;
    
    // header height -75, bottom height -30    
    var vnEditerHeight = app.getContainer().getActualRect().height - 105;
    var vbReadOnly = app.getAppProperty("readOnly");
    
    var maxCharCount = app.getAppProperty("maxCharCount");
    if (ValueUtil.isNull(maxCharCount)) {
        maxCharCount = 20000;
    }
    
    if (!mbLoaded) return;
    
    var _app = e.control.getAppInstance();
    var voMenuInfo = util.Auth.getMenuInfo(_app);
    var vsAppId = ""; // 앱 ID
    var vsMenuNo = ""; // 메뉴 NO
    
    if (voMenuInfo != null && voMenuInfo.size() > 0) {
        
        vsAppId = voMenuInfo.get("URL_ADDR"); // 앱 ID
        vsMenuNo = voMenuInfo.get("MENU_NO"); // 메뉴 NO
        
        //submit.setHeader("_AUTH_APP_ID", vsAppId); //sysLog 적용을 위한 hearder 앱 ID 추가  
        //submit.addParameter("_AUTH_APP_ID", vsAppId);
        //submit.addParameter("_AUTH_MENU_NO", vsMenuNo);
        //console.log("#### vsAppId", vsAppId);
        //console.log("#### vsMenuNo", vsMenuNo);
    }
    
    shlCkEditor.registerComponent("ckeditor", content);
    var elckEditor = document.createElement("ckeditor");
    elckEditor.id = "CkEditor" + "_" + vsMenuNo;
    
    msValNo = "CkEditor" + "_" + vsMenuNo;
    content.appendChild(elckEditor);
    
    moEditor = CKEDITOR.replace(document.querySelector("#CkEditor" + "_" + vsMenuNo), {
        width: 'auto',
        height: vnEditerHeight,
        allowedContent: true,
        font_names: '맑은 고딕/Malgun Gothic;굴림/Gulim;돋움/Dotum',
        font_defaultLabel: 'Noto Sans KR/Noto Sans KR',
        extraPlugins: 'wordcount',
        //글자수 제한 없음
        wordcount: {
            showCharCount: true,
            maxCharCount: maxCharCount
        },
        startupFocus: false,
        filebrowserImageUploadUrl: '../isry/itgcm/sysmgmt/file/imageUpload.do?_AUTH_APP_ID=' + vsAppId + '&_AUTH_MENU_NO=' + vsMenuNo,
        uploadUrl: '../isry/itgcm/sysmgmt/file/imageUpload.do?_AUTH_APP_ID=' + vsAppId + '&_AUTH_MENU_NO=' + vsMenuNo
    });
    
    CKEDITOR.config.enterMode = CKEDITOR.ENTER_BR;
    CKEDITOR.config.removePlugins = 'resize';
    
    CKEDITOR.on('instanceReady', function(evt) {
//        moEditor = evt.editor;
        moEditor.setReadOnly(vbReadOnly);
    });
    
    CKEDITOR.on("dialogDefinition", function(evt) {
        var data = evt.data;
        var def = data.definition;
        if (data.name == 'image') {
            var dialog = def.dialog;
            dialog.on('show', function(obj) {
                this.selectPage('Upload'); //업로드텝으로 시작
            });
            
            //var defUrl = def.getContents('info').get('txtUrl');
            //defUrl.onChange = function(e) {
            
            //}
            def.removeContents('Link'); // 링크탭 제거
        }
    })
}

/**
 * Editor Value를 반환합니다. 
 * @return {String} Value
 */
exports.getValue = function() {
    
    if (!moEditor) return false;
    
    return moEditor.getData();
    
}

/**
 * Editor Value를 입력합니다.
 * @param {String} psValue 입력 값
 * @param {Boolean} pbIsHtml? html 여부
 */
exports.setValue = function(psValue, pbIsHtml) {
    
    if (!moEditor) {
        var i = 0;
        var loadInterval = setInterval(function() {
            i++;
            if (moEditor) {
                clearInterval(loadInterval);
                 console.log("moeditor1 : ", moEditor);
                return moEditor.setData(psValue);
            } else if (i > 20) {
                clearInterval(loadInterval);
            }
        }, 100);
    } else {
        if (pbIsHtml) {
            moEditor.insertHtml(psValue);
        } else {
            console.log("moeditor : ", moEditor);
            moEditor.setData(psValue);
            console.log("data :" + moEditor.getData());
        }
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (!mbLoaded) return;
    
    if (e.property == "readOnly") {
        moEditor.setReadOnly(e.newValue);
    }
}