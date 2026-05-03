/************************************************
 * @파일명 : 123qwezxc.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2023. 9. 6. 오후 7:44:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
// 게시글 상태
var msBrdDtlType = "READ";
//=================================================================================
// [Function]
//================================================================================= 
/**
 * 목록화면에서 전달받은 정보구성
 * @param {any} poData 데이터
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlData(poData,psType) {
    var voDsBrdList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    var vcGrpCont = app.lookup("grpCont");
    voDmDtlParma.build(poData);
    
    if(psType == 'CREATE'){         /* 답변x */
        msBrdDtlType == "CREATE"
        util.Control.setReadOnly(app, false,"rdb1");
        util.Control.setVisible(app, true, ["btnSave","btnCancel","btnMsg"]);
        util.Control.setVisible(app, false, ["btnUpdate","btnList","btnMail"]);
        // html스니펫, 에디터 전환 
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        /*mdi 특성상 따라오는 value 처리 */
        app.lookup("cmnHtmlEditor").setValue('');
        doList('CREATE');
    }else if(psType == 'READ'){     /* 답변o */
        msBrdDtlType == "READ"
        util.Control.setReadOnly(app, true,"rdb1");
        util.Control.setVisible(app, true, ["btnUpdate","btnList","btnMail","btnMsg"]);
        util.Control.setVisible(app, false, ["btnSave","btnCancel"]);
        // html스니펫, 에디터 전환 
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        doList();
    }else if(psType == 'UPDATE'){   /* 수정 */
        msBrdDtlType == "UPDATE"
        util.Control.setReadOnly(app, false,"rdb1");
        util.Control.setVisible(app, true, ["btnSave","btnCancel","btnList","btnMsg"]);
        util.Control.setVisible(app, false, ["btnUpdate","btnMail"]);
        // html스니펫, 에디터 전환 
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        doList('UPDATE');
    }
}
exports.setDtlData = setDtlData;
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    var dsBoardList = app.lookup("dsBoardList");
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            /*editForm(작성,수정) 일때 값 세팅*/
            if (psStatus == 'CREATE'){
                var userInstNm = util.Auth.getUserInfo(app, "INST_NM");
                var userNmId = util.Auth.getUserInfo(app, "USER_NM") + '&nbsp;' + '&nbsp;' + util.Auth.getUserInfo(app, "USER_ID");
                app.lookup("opt38").value = userInstNm;
                app.lookup("opt39").value = userNmId;
                util.DataSet.setValue(app, "dsBoardList", 0, "ANS_INST_NO", util.Auth.getUserInfo(app, "INST_NO"));
                util.DataSet.setValue(app, "dsBoardList", 0, "ANS_ENFSN_NO", util.Auth.getUserInfo(app, "ENFSN_NO"));                
            }else if(psStatus == 'UPDATE') {
                var userInstNm = util.Auth.getUserInfo(app, "INST_NM");
                var userNmId = util.Auth.getUserInfo(app, "USER_NM") + '&nbsp;' + '&nbsp;' + util.Auth.getUserInfo(app, "USER_ID");
                app.lookup("opt38").value = userInstNm;
                app.lookup("opt39").value = userNmId;
                app.lookup("opt40").value = "";
                util.DataSet.setValue(app, "dsBoardList", 0, "ANS_INST_NO", util.Auth.getUserInfo(app, "INST_NO"));
                util.DataSet.setValue(app, "dsBoardList", 0, "ANS_ENFSN_NO", util.Auth.getUserInfo(app, "ENFSN_NO"));
                app.lookup("cmnHtmlEditor").setValue(dsBoardList.getValue(0, "ANS_CN"));
            }
            app.lookup("grpData").redraw();
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(){
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            selectMdiItem();
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}
/**
 * 목록창 전환
 */
function selectMdiItem() {
    var hostApp = app.getHostAppInstance();
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
    // 목록 이동시 editData reset
    app.lookup("dsBoardList").realDeleteRow(0);
    app.lookup("grpData").redraw();
    app.lookup("grpCont").redraw();
}
/**
 * 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _isModified() {
    var voDsBrdList = app.lookup("dsBoardList");
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vsContent = vcHtmlEdit.getValue();
    var vsBeforeCont = voDsBrdList.getValue(0, "ANS_CN");

    var vbIsModified = false;
    if (vsContent != vsBeforeCont) {
        vbIsModified = true;
    }else if(voDsBrdList.getValue(0, "PRGRS_STTS_SE_CD") != voDsBrdList.getValue(0, "PRGRS_STTS_SE_CD2")){
        vbIsModified = true;
    }
    
    return vbIsModified;
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    app.lookup("grpData").redraw();
//  // 화면 구성시 필요한 데이터 조회
//  util.Submit.send(app, "subOnload", function(pbSuccess){
//      if(pbSuccess){
//          
//      }
//  });
    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    util.DataMap.reset(app, "dmSearch");
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var voDsBrdList = app.lookup("dsBoardList");
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    
    var vsContent = vcHtmlEdit.getValue();
    var vsBeforeCont = voDsBrdList.getValue(0, "ANS_CN");
    if (msBrdDtlType == "READ") {
        selectMdiItem();
    } else {
         /*목록전환시 유효성 처리*/ 
        if (_isModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vsContent = vcHtmlEdit.getValue();
    var voDsBrdList = app.lookup("dsBoardList");
    
    if(voDsBrdList.getValue(0, 'PRGRS_STTS_SE_CD') == '1'){
        util.Msg.alert(app, "승인/반려를 체크해주세요.");
        return false;   
    }
    
    // 변경 사항 체크
    if (!_isModified()) {
        util.Msg.alert(app, "INF-M006");
        return false;
    }
    
    if (vsContent.length == 0) {
        util.Msg.alert(app, "답변내용 작성을 부탁드립니다.");
        return false;
    }
    
    // 에디터 값 데이터 셋 저장
    var vsContent = vcHtmlEdit.getValue();
    var vsAnsSndngDt = moment().format("YYYYMMDD");
    util.DataSet.setValue(app, "dsBoardList", 0, "ANS_CN", vsContent);
    // 저장할때의 시간
    util.DataSet.setValue(app, "dsBoardList", 0, "ANS_SNDNG_DT", vsAnsSndngDt);
    doSave();
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    setDtlData('','UPDATE');
}
/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(e){
    var voDsBrdList = app.lookup("dsBoardList");
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vsContent = vcHtmlEdit.getValue();
    var vsBeforeCont = voDsBrdList.getValue(0, "ANS_CN");
    
    if(voDsBrdList.getValue(0, "PRGRS_STTS_SE_CD") == '1'){ /*등록일때 취소 -> 목록으로 이동*/
         /*목록전환시 유효성 처리*/ 
        if (_isModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }
    }else{
         /*목록전환시 유효성 처리*/ 
        if (_isModified()) {    /*수정일때 취소 -> ReadForm 이동 */
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                setDtlData('','READ');
            });
        } else {
            setDtlData('','READ');
        }
    }
    
}
/*
 * "메일쓰기" 버튼(btn20)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onMailBtnClick(e) {
    var btn18 = e.control;
    
    var data = "";
    var dsBoardList = app.lookup("dsBoardList").getRowData(0);
    
    data = {
            RECEIVER_EMAIL: dsBoardList.USER_EMAIL,
            RECEIVER_FLNM: dsBoardList.USER_NM,
            CONTENTS: dsBoardList.ANS_CN
        }
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 1050, 820, function(/*cpr.events.CUIEvent*/ e){
        
    }, data);   
}

/*
 * "문자발송" 버튼(btnAdd5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onMsgBtnClick(e) {
    var btnMsg = e.control;

    var dsBoardList = app.lookup("dsBoardList").getRowData(0);

    var btnMail = e.control;
        var data={
            RECEIVER_SMS: dsBoardList.USER_PHONENUM.replace("-", ""),
            RECEIVER_FLNM: dsBoardList.USER_NM,
            CONTENTS: '[Web발신]\n' + '고객의 소리 답변이 메일로 발송되었습니다.\n' + '-청소년사이버상담센터-'
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송", 940, 760, function( /*cpr.events.CUIEvent*/ e) {}, data);
}