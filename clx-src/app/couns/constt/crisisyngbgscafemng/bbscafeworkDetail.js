/************************************************
 * @파일명 : bbscafeworkDetail.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 19. 오후 2:57:23
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-07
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
    app.lookup("dtiWrtDt").value = moment().format("YYYY-MM-DD");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "CREATE") {
        console.log("c3");
        voDsBrdDtlList.clear();
        voDsBrdDtlList.insertRowData(0, true, poData);
        
        app.lookup("grpBoardDtl").redraw();
        setDtlCrud(psType);    
            
    } else if (psType == "READ") {
        console.log("test2::"+util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO"));
        doDtlList();
    }
    
//    setDtlCrud(psType);
    
}
exports.setDtlData = setDtlData;


/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var vcGrpCont = app.lookup("grpCont");
    
    if (psType == "READ") {
        
        var a = util.DataSet.getValue(app, "dsBoardList", 0, "PR_WORDS_RINP_YN");//홍보문구 1
        var b = util.DataSet.getValue(app, "dsBoardList", 0, "CORE_CMNT_WRITN_YN");//상담댓글 2
        var c = util.DataSet.getValue(app, "dsBoardList", 0, "ALINE_MEPA_YN");//한줄메모 3
        var d = util.DataSet.getValue(app, "dsBoardList", 0, "PR_ETC_DTL_CN");//기타 4
        
        app.lookup("ipbPrMthd").putValue("");
        
        if(a == 'Y'){
            a = 1;
        }
        if(b == 'Y'){
            b = 2;
        }
        if(c == 'Y'){
            c = 3;
        }
        if(d != null && d != ""){
            app.lookup("ipbPrMthd").putValue(d);
            d = 4;
            console.log("d:"+d);
        }
        
        var dmChk = a+","+ b +","+ c +","+ d;
        util.DataMap.setValue(app, "dmSearch", "test", dmChk);
        console.log("dm::"+dmChk);
        
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        util.Control.setVisible(app, false, ["btn3", "btnRestore"]);
        util.Control.setVisible(app, true, ["btn4", "btn5", "btn7"]);
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);

    } else {
        
        if (psType == "UPDATE") {
            util.Control.setReadOnly(app, false, "grpBoardDtl");
            
            // TODO 권한 처리 필요            
            var vcEditer = app.lookup("cmnHtmlEditor");
            var vsSeltContVal = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_CN");
            
            console.log("vsSeltContVal::"+vsSeltContVal);
            
            util.Control.setVisible(app, false, ["btn5", "btn4", "btn7"]);
            util.Control.setVisible(app, true, ["btn3", "btnRestore"]);
            
            vcGrpCont.getLayout().setRowVisible(0, false);
            vcGrpCont.getLayout().setRowVisible(1, true);

            // 수정시 editor에 데이터 삽입
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
        }else{           
            console.log("c4");
            util.Control.setReadOnly(app, true, "dtiWrtDt");
            
            var vcEditer = app.lookup("cmnHtmlEditor");
            util.Control.setReadOnly(app, false, "grpBoardDtl");
            
            util.Control.setVisible(app, true, ["btn3", "btn7"]);
            util.Control.setVisible(app, false, ["btn4", "btn5", "btnRestore"]);
            
            vcGrpCont.getLayout().setRowVisible(0, false);
            vcGrpCont.getLayout().setRowVisible(1, true);
            
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(" ");
            });
        }
    }
    
}


/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
//        var val = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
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


/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    var test = app.lookup("dmSearch").getValue("test")+'';
    test = test.split(',');
    console.log("???"+test);
    for(var idx = 0; idx < test.length; idx++){
    	if(test[idx] == 1){
    	    console.log("1번");
    	    util.DataSet.setValue(app, "dsBoardList", 0, "PR_WORDS_RINP_YN", 'Y');
    	    
    	} else if (test[idx] == 2){
    	    console.log("2번");
    	    util.DataSet.setValue(app, "dsBoardList", 0, "CORE_CMNT_WRITN_YN", 'Y');
    	    
    	} else if (test[idx] == 3){
    	    console.log("3번");
    	    util.DataSet.setValue(app, "dsBoardList", 0, "ALINE_MEPA_YN", 'Y');
    	    
    	} else if (test[idx] == 4){
    	    var words = app.lookup("ipbPrMthd").value
    	    console.log("4번:"+words);
    	    util.DataSet.setValue(app, "dsBoardList", 0, "PR_ETC_DTL_CN", words);
    	    
    	}
    }
    
    var a = util.DataSet.getValue(app, "dsBoardList", 0, "PR_WORDS_RINP_YN");//홍보문구 1
    var b = util.DataSet.getValue(app, "dsBoardList", 0, "CORE_CMNT_WRITN_YN");//상담댓글 2
    var c = util.DataSet.getValue(app, "dsBoardList", 0, "ALINE_MEPA_YN");//한줄메모 3
    var d = util.DataSet.getValue(app, "dsBoardList", 0, "PR_ETC_DTL_CN");//기타 4
    
    app.lookup("ipbPrMthd").putValue("");
    
    if(a == 'Y'){
        a = 1;
    }
    if(b == 'Y'){
        b = 2;
    }
    if(c == 'Y'){
        c = 3;
    }
    if(d != null && d != ""){
        app.lookup("ipbPrMthd").putValue(d);
        d = 4;
        console.log("d:"+d);
    }
    
    var dmChk = a+","+ b +","+ c +","+ d;
    var dmserch = app.lookup("dmSearch").getValue("test")+'';
    console.log("비교::"+dmChk+"//"+dmserch);
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    // 에디터값 변경사항 체크(에디터 사용시에만 적용)
    var vcEditer = app.lookup("cmnHtmlEditor");
    var vsContent = vcEditer.getValue();
    var vsBeforeCn = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_CN");
    
    var byte = 0;
    for (var i=0; i<vsContent.length; i++){
        (vsContent.charCodeAt(i) > 127 ? byte+=3 : byte++);
    
    }
    console.log("dddddd:"+byte);
    if(byte > 65000){
        util.Msg.alert(app, "입력한 내용이 너무 깁니다.");
        return false;
        
    }
    
    if(dmChk == dmserch){
        if (vsContent == vsBeforeCn) {
            // 입력 프리폼 변경사항 체크(프리폼에 데이터셋 바인딩시 동작)
            if (!util.FreeForm.isModified(app, "grpBoardDtl", "MSG")) return false;
        }        
    } 
    
    // 저장시 에디터 값 데이터셋 삽입
    util.DataSet.setValue(app, "dsBoardList", 0, "BBSCTT_CN", vsContent);
    
    doSave();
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
                var vnBbsENo = app.lookup("subSave").getMetadata("BBSCTT_ESNTAL_NO");
                console.log("vnBbsENo::"+vnBbsENo);
                util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                
//                util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");
                
                doDtlList("save");
            }
            
        }
    });
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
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
    var vsEditVal = app.lookup("cmnHtmlEditor").getValue();
    
    if (vnRowState == 2) { // 신규등록
    
        if (!ValueUtil.isNull(vsEditVal)) { // 내용 체크
            vbIsModified = true;
        } else if (!ValueUtil.isNull(app.lookup("ipbBbscttTtlNm").value)) { // 제목 체크
            vbIsModified = true;
        }
        
        if (vbIsModified) {
            // 신규등록 화면에서 취소시 화면전환
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }
        
    } else {
        
        if (voDsBrdDtlList.isModified()) {
            vbIsModified = true;
        } else if (vsEditVal != voDsBrdDtlList.getValue(0, "BBSCTT_CN")) {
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

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
        }
    });

}


