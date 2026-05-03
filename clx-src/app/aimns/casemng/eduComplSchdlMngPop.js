/************************************************
 * @파일명 : EduComplSchdlMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2023. 6. 7. 오후 2:59:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var isSave = "";

var beforeBgngYmd;
var beforeEndYmd;
var beforeFnshYmd;

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            
            app.close(isSave);
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        app.lookup("dmSearch").build(voInitValue.data);
        util.Control.redraw(app, "grp1");
    }
    
    beforeBgngYmd = app.lookup("dmSearch").getValue("BGNG_YMD");
    beforeEndYmd = app.lookup("dmSearch").getValue("END_YMD");
    beforeFnshYmd = app.lookup("dmSearch").getValue("FNSH_YMD");
    
    //총괄, 위탁사업관리담당자만 저장버튼 보임
    var groupSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    
    if (groupSeCd == "210" || groupSeCd == "330" || groupSeCd == "310" || groupSeCd == "200") {
        app.lookup("btnSave").visible = true;
    } else {
        app.lookup("btnSave").visible = false;
    }
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    var btn8 = e.control;
    app.close(isSave);
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    var dti1 = app.lookup("dti1");
    var dti2 = app.lookup("dti2");
    var dti3 = app.lookup("dti3");
    var dmSearch = app.lookup("dmSearch");
    
    if (beforeBgngYmd == dmSearch.getValue("BGNG_YMD") && beforeEndYmd == dmSearch.getValue("END_YMD") && beforeFnshYmd == dmSearch.getValue("FNSH_YMD")) {
        util.Msg.alert(app, "INF-M006");
        return false;
    }
    
    if (dti1.value == null || dti1.value == '') {
        if (dti2.value != null || dti2.value != '') {
            util.Msg.alert(app, "INF-M000", "종료일자를 선택하시려면 시작일자를 먼저 입력해 주셔야 합니다.");
            return false;
        }
        if (dti3.value != null || dti3.value != '') {
            util.Msg.alert(app, "INF-M000", "수료일자를 선택하시려면 시작일자를 먼저 입력해 주셔야 합니다.");
            return false;
        }
    }
    if ((dti2.value && dti1.value > dti2.value) || (dti3.value && dti1.value > dti3.value)) {
        util.Msg.alert(app, "INF-M000", "종료/수료 일자를 시작일자 이후로 선택해 주세요.");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doSave();
    }, function() {}, "저장확인");
}