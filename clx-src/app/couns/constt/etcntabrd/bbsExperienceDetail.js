/************************************************
 * @파일명 : bbsExperienceDetail.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 22. 오전 10:38:35
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-08
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================


/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "CREATE") {
        util.Submit.send(app, "subCmb", function(pbSuccess) {
            if (pbSuccess) {
                voDsBrdDtlList.clear();
                voDsBrdDtlList.insertRowData(0, true, poData);
                app.lookup("grpBoardDtl").redraw();
                setDtlCrud(psType);    
            }
        });  
    } else if (psType == "READ") {
        console.log("test2::"+util.DataMap.getValue(app, "dmDtlParam", "INDEX_SN"));
        doDtlList();
    }
    
//    setDtlCrud(psType);
    
}
exports.setDtlData = setDtlData;


/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
//        var val = util.DataMap.getValue(app, "dmDtlParam", "INDEX_SN");
//        console.log("dmDtlParam::"+val);
        if (pbSuccess) {
            // TODO 권한 처리 필요            
            app.lookup("grpBoardDtl").redraw();
            
            setDtlCrud("READ");
            
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
    });
};


/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var vcGrpCont = app.lookup("grpCont");
    
    if (psType == "READ") {
        
        var id = util.DataSet.getValue(app, "dsBoardList", 0, "FRST_RGTR_ID");
        var loginId = util.Auth.getUserInfo(app, "USER_ID");
        
        console.log("id::"+id+"//loginId::"+loginId);
        
        if(id == loginId){
            
            util.Control.setVisible(app, false, ["btn6","btnRestore"]);
            util.Control.setVisible(app, true, ["btnRevise","btn16","btnDelete"]);    
               
        } else {
            util.Control.setVisible(app, false, ["btn6","btnRestore", "btnDelete", "btnRevise"]);
            util.Control.setVisible(app, true, ["btn16"]);  
        }

        util.Control.setReadOnly(app, true, "grpBoardDtl");
    
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        //txa2
    } else {
        
        if (psType == "UPDATE") {
            
            // TODO 권한 처리 필요            
            var vcEditer = app.lookup("cmnHtmlEditorBbscttDtlCn");
            var vsSeltContVal = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_DTL_CN");
            
            util.Control.setVisible(app, false, ["btn16","btnRevise","btnDelete"]);
            util.Control.setVisible(app, true, ["btnRestore","btn6"]);
            
            util.Control.setReadOnly(app, false, "grpBoardDtl");
        
            vcGrpCont.getLayout().setRowVisible(0, false);
            vcGrpCont.getLayout().setRowVisible(1, true);
            
            // 수정시 editor에 데이터 삽입
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
        }else if(psType == "CREATE"){       
            app.lookup("cmbBbscttTtlNm").selectItem(0);
                
            util.Control.setVisible(app, false, ["btn16","btnRevise","btnDelete"]);
            util.Control.setVisible(app, true, ["btnRestore","btn6"]);
            
            util.Control.setReadOnly(app, false, "grpBoardDtl");
        
            vcGrpCont.getLayout().setRowVisible(0, false);
            vcGrpCont.getLayout().setRowVisible(1, true);
            
            var vcEditer = app.lookup("cmnHtmlEditorBbscttDtlCn");
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(" ");
            });
        }

    }
    
}

/*
 * "등록" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    var content = app.lookup("cmnHtmlEditorBbscttDtlCn").getValue();
    
    var byte = 0;
    for (var i=0; i<content.length; i++){
        (content.charCodeAt(i) > 127 ? byte+=3 : byte++);
    
    }
    console.log(byte);
    if(byte > 65000){
        util.Msg.alert(app, "입력한 내용이 너무 깁니다.");
        return false;
        
    }
    
    if(content.length == 0 || content.trim() == ""){
        util.Msg.alert(app, "내용을 입력해주세요", function(){
//            app.lookup("txa1").focus();
        }, "내용입력");
          console.log("val2"+content);
          
    } else {
        // 입력 프리폼 유효성 체크
        if (!util.validate(app, "grpBoardDtl")) return false;
        
        // 에디터값 변경사항 체크(에디터 사용시에만 적용)
        var vcEditer = app.lookup("cmnHtmlEditorBbscttDtlCn");
        var vsContent = vcEditer.getValue();
        var vsBeforeCn = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_DTL_CN");
        
        if (vsContent == vsBeforeCn) {
            // 입력 프리폼 변경사항 체크(프리폼에 데이터셋 바인딩시 동작)
            if (!util.FreeForm.isModified(app, "grpBoardDtl", "MSG")) return false;
        }
        
        // 저장시 에디터 값 데이터셋 삽입
        util.DataSet.setValue(app, "dsBoardList", 0, "BBSCTT_DTL_CN", vsContent);
        
        doSave();
        
    }
    
}


/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doSave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            // 저장여부
            mbIsSave = true;
            
            // 삭제시 재조회
            if (psStatus == "DELETE") {
                
                var voHostApp = app.getHostAppInstance();
                if (voHostApp.hasAppMethod("selectMdiItem")) {
                    voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                }
                
            } else {                
                // 저장시 재조회를 위한 게시글 시퀀스값 저장            
                var vnBbsENo = app.lookup("subSave").getMetadata("INDEX_SN");
                util.DataMap.setValue(app, "dmDtlParam", "INDEX_SN", vnBbsENo);
                
//                util.DataSet.getValue(app, "dsBoardList", 0, "INDEX_SN");
                
                doDtlList("save");
            }
            
        }
    });
}

/*
 * "닫기" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e){
    var btn16 = e.control;
    
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
        
        mbIsSave = false;
    }
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    setDtlCrud("UPDATE");
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
//    alert(util.DataSet.getValue(app, "dsBoardList", 0, "INDEX_SN"));
    util.Msg.confirm(app, "CRM-M002", null, function() {
        util.DataSet.deleteRow(app, "dsBoardList", 0);
        doSave("DELETE");
    });
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var hostApp = app.getHostAppInstance();
    var voDsBrdDtlList = app.lookup("dsBoardList");
    
    var vnRowState = voDsBrdDtlList.getRowState(0);
    
    // TODO 취소 유효성 처리
    var vbIsModified = false;
    var vsEditVal = app.lookup("cmnHtmlEditorBbscttDtlCn").getValue();
    
    if (vnRowState == 2) { // 신규등록
    
        if (!ValueUtil.isNull(vsEditVal)) { // 내용 체크
            vbIsModified = true;
        }
        
        if (vbIsModified) {
            // 신규등록 화면에서 취소시 화면전환
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                voDsBrdDtlList.revert();
                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }
        
    } else {
        
        if (voDsBrdDtlList.isModified()) {
            vbIsModified = true;
        } else if (vsEditVal != voDsBrdDtlList.getValue(0, "BBSCTT_DTL_CN")) {
            vbIsModified = true;
        }
        
        if (vbIsModified) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                // 데이터 셋 초기값 전환
                voDsBrdDtlList.revert();
                
                var voDmColData = app.lookup("dmDtlParam");
                
                // 바인딩된 데이터맵 초기화
                var dmCol = voDmColData.getHeaders().length;
                var hdr = voDmColData.getHeaders();
                for(var i=0; i<dmCol; i++){
                    var ColNm = hdr[i].getName();
                }
                
                util.Control.redraw(app, "grpBoardDtl");
                
                setDtlCrud("READ");
            });
        } else {
            setDtlCrud("READ");
        }
        
    }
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
}
