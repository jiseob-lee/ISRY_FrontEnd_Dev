/************************************************
 * @파일명 : bbserrDetail.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 28. 오후 4:00:58
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var mbIsSaveRply = false; // 저장여부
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
    var voDsBrdDtlList = app.lookup("dsList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (psType == "BOARDCREATE") {
                if (pbSuccess) {
                    voDsBrdDtlList.clear();
                    voDsBrdDtlList.insertRowData(0, true, poData);
                    app.lookup("grpBoardDtl").redraw();
                    console.log("NUM:"+voDmDtlParma.getValue("NUM"));
                    setDtlCrud("BOARDCREATE");                                
                }
            
        } else if (psType == "BORDREAD") {
            doDtlList();
        } else if(psType == "RPLYREAD"){
            doDtlList();
        }
    });
    
//    setDtlCrud(psType);
    
}
exports.setDtlData = setDtlData;


/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var vcGrpCont = app.lookup("grpCont");//게시글
    var vcGrpCont3 = app.lookup("grpContNm3");//답글
    var num = app.lookup("dmDtlParam").getValue("NUM");
    
    if(num == 1){
        if (psType == "BORDREAD") {
            
            util.Control.setReadOnly(app, true, ["grpBoardDtl"]);
            util.Control.setVisible(app, false, ["grpBoardDtl2"]);
            
            // editor 숨김처리 및 html 스니펫 출력
            vcGrpCont.getLayout().setRowVisible(0, true);
            vcGrpCont.getLayout().setRowVisible(1, false);      
            vcGrpCont3.getLayout().setRowVisible(0, true);
            vcGrpCont3.getLayout().setRowVisible(1, false); 
            
            util.Control.setVisible(app, true, ["btnRevise", "btnDelete", "btnReply2", "btn18", "btn19"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
            util.Control.setEnable(app, false, ["cmnMultifileupload"]);
            
        } else {
            if (psType == "BOARDUPDATE") {  
                // TODO 권한 처리 필요            
                var vcEditer = app.lookup("cmnHtmlEditor");
                var vsSeltContVal = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_CN");
                
                util.Control.setReadOnly(app, false, "grpBoardDtl");
                util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnReply2"]);
                util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btn18", "btn19"]);
                util.Control.setEnable(app, true, ["cmnMultifileupload"]);
                
                vcGrpCont.getLayout().setRowVisible(0, false);
                vcGrpCont.getLayout().setRowVisible(1, true);
                vcGrpCont3.getLayout().setRowVisible(0, true);
                vcGrpCont3.getLayout().setRowVisible(1, false); 
                
                // 수정시 editor에 데이터 삽입
                // 렌더링 완료 후 동작(에디터 load 이후)
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue(vsSeltContVal);
                });
            } else if(psType == "BOARDCREATE") {
                
                // 첨부파일 목록을 제거합니다.
                app.lookup("cmnMultifileupload").removeAllFiles();
                
                //console.log("BOARDCREATE");
                var vcEditer = app.lookup("cmnHtmlEditor");
                util.Control.setReadOnly(app, false, "grpBoardDtl");
                
                util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
                util.Control.setVisible(app, false, ["btnRevise", "btnDelete","btnReply2", "btn18", "btn19"
                ,"grpBoardDtl2"]);
                util.Control.setEnable(app, true, ["cmnMultifileupload"]);
                
                vcGrpCont.getLayout().setRowVisible(0, false);
                vcGrpCont.getLayout().setRowVisible(1, true);   
                
                // 렌더링 완료 후 동작(에디터 load 이후)
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue(" ");
                });          
            }
        }
    }else{
        
        if(psType == 'RESCREATE'){
            // 첨부파일 목록을 제거합니다.
            app.lookup("cmnMultifileupload2").removeAllFiles();
            
            var vcEditer = app.lookup("cmnHtmlEditor2");
            var voDsRplyList = app.lookup("dsRplyList");
            var voRplyParam = app.lookup("dmRplyParam");
            var vcGrpCont = app.lookup("grpContNm3");
            
            util.Control.setVisible(app, true, ["grpBoardDtl2"]);
            util.Control.setReadOnly(app, false, "grpBoardDtl2");
            vcGrpCont.getLayout().setRowVisible(0, false);
            vcGrpCont.getLayout().setRowVisible(1, true);
            
            util.Control.setFocus(app, "ipbBbscttTtlNm2");
            util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnReply2"]);
            util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
            util.Control.setEnable(app, false, ["cmnMultifileupload"]);
            util.Control.setEnable(app, true, ["cmnMultifileupload2"]);
            
            var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
            voRplyParam.setValue("WRTR_NM_ENCPT", voUserNm);
            
            voDsRplyList.clear();
            voDsRplyList.insertRowData(0, true, voRplyParam.getDatas());     
            
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(" ");
            }); 
            
        }else if(psType == 'RPLYREAD'){
            app.lookup("ipbBbscttTtlNm2").focus();
            
            util.Control.setVisible(app, true, "grpBoardDtl2");  
            util.Control.setReadOnly(app, true, "grpBoardDtl2");
            util.Control.setReadOnly(app, true, "grpBoardDtl");
            
            util.Control.setVisible(app, true, ["btnRevise", "btnDelete", "btn16", "btn18", "btn19"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore", "btnReply2"]);
            util.Control.setEnable(app, false, ["cmnMultifileupload", "cmnMultifileupload2"]);

            vcGrpCont.getLayout().setRowVisible(0, true);
            vcGrpCont.getLayout().setRowVisible(1, false);      
            vcGrpCont3.getLayout().setRowVisible(0, true);
            vcGrpCont3.getLayout().setRowVisible(1, false); 
            
            app.lookup("grpBoardDtl").redraw();
            
        }else if(psType == 'RPLYUPDATE'){//답글수정  
            // TODO 권한 처리 필요            
            var vcEditer = app.lookup("cmnHtmlEditor2");
            var vsSeltContVal = util.DataSet.getValue(app, "dsRplyList", 0, "RETE_CN");
            
            util.Control.setReadOnly(app, false, ["grpBoardDtl2"]);
            util.Control.setVisible(app, true, ["grpBoardDtl2"]);
            
            vcGrpCont.getLayout().setRowVisible(0, true);
            vcGrpCont.getLayout().setRowVisible(1, false);
            vcGrpCont3.getLayout().setRowVisible(0, false);
            vcGrpCont3.getLayout().setRowVisible(1, true);
            
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
            util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btn16", "btnReply2"]);
            util.Control.setEnable(app, false, ["cmnMultifileupload"]);
            util.Control.setEnable(app, true, ["cmnMultifileupload2"]);
            
            // 수정시 editor에 데이터 삽입
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
        }
    }
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;

    var num = app.lookup("dmDtlParam").getValue("NUM");
    if(num == 1){
        // 입력 프리폼 유효성 체크
        if (!util.validate(app, "grpBoardDtl")) return false;
        
        // 에디터값 변경사항 체크(에디터 사용시에만 적용)
        var vcEditer = app.lookup("cmnHtmlEditor");
        var vcfld = app.lookup("cmnMultifileupload");//첨부파일
        var vsContent = vcEditer.getValue();
        var vsTitle = app.lookup("ipbBbscttTtlNm").value;
        
        var vsBeforeCn = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_CN");
        var vsBeforeTi = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_TTL_NM");
        
        if(vsTitle == null | vsTitle == ""){   //제목값이 없을 때
            
            util.Msg.alert(app, "WRN-M001", ["제목"], function(){
                app.lookup("ipbBbscttTtlNm").focus();           
            })
            return false;
            
        }else if(vsContent == null | vsContent == ""){ //내용값이 없을 때
            
            util.Msg.alert(app, "WRN-M001", ["내용"], function(){             
                app.lookup("cmnHtmlEditor").focus();
            })
            return false;

        }
        
        var vbIsModified = false;
    
        if(util.FreeForm.isModified(app, "grpBoardDtl")){
            vbIsModified = true;
        } else if(vcfld.isFileModified()){
            vbIsModified = true;
        } else if(vsContent != vsBeforeCn){
            vbIsModified = true;
        } else if(vsTitle != vsBeforeTi){
            vbIsModified = true;
        }
        
        var byte = 0;
        for (var i=0; i<vsContent.length; i++){
            (vsContent.charCodeAt(i) > 127 ? byte+=3 : byte++);
        
        }
        if(byte > 65000){
            util.Msg.alert(app, "입력한 내용이 너무 깁니다.");
            return false;
            
        }
        
        if(vbIsModified){ // 변경사항이 있을때 저장 작업    
            // 저장시 에디터 값 데이터셋 삽입
            util.DataSet.setValue(app, "dsList", 0, "BBSCTT_CN", vsContent);
            
            vcfld.send(doSave);
            
        } else { // 변경사항이 없을때 알림    
            //console.log("1:"+vbIsModified);
            util.Msg.alert(app, "INF-M006");
        }
        
    }else{
        // 입력 프리폼 유효성 체크
        if (!util.validate(app, "grpBoardDtl2")) return false;
        
        // 에디터값 변경사항 체크(에디터 사용시에만 적용)
        var vcfld = app.lookup("cmnMultifileupload2");//첨부파일
        var vcEditer = app.lookup("cmnHtmlEditor2");
        var vsContent = vcEditer.getValue();
        var vcTitle3 = app.lookup("ipbBbscttTtlNm2").value;
        
        var vsBeforeCn = util.DataSet.getValue(app, "dsRplyList", 0, "RETE_CN");
        var vsBeforeTi = util.DataSet.getValue(app, "dsRplyList", 0, "RETE_TTL_NM");
        
        if(vcTitle3 == null | vcTitle3 == ""){   //제목값이 없을 때
            
            util.Msg.alert(app, "WRN-M001", ["제목"], function(){
                app.lookup("ipbBbscttTtlNm2").focus();           
            })
            return false;
            
        }else if(vsContent == null | vsContent == ""){ //내용값이 없을 때
            
            util.Msg.alert(app, "WRN-M001", ["내용"])
            return false;

        }
        
        var vbIsModified = false;
        
        if(util.FreeForm.isModified(app, "grpBoardDtl")){
            vbIsModified = true;
        } else if(vcfld.isFileModified()){
            vbIsModified = true;
        } else if(vsContent != vsBeforeCn){
            vbIsModified = true;
        }
        
        var byte = 0;
        for (var i=0; i<vsContent.length; i++){
            (vsContent.charCodeAt(i) > 127 ? byte+=3 : byte++);
        
        }
        if(byte > 65000){
            util.Msg.alert(app, "입력한 내용이 너무 깁니다.");
            return false;
            
        }
        
        if(vbIsModified){ // 변경사항이 있을때 저장 작업    
            // 저장시 에디터 값 데이터셋 삽입
            util.DataSet.setValue(app, "dsRplyList", 0, "RETE_CN", vsContent);
            
            vcfld.send(doSave);
            
        } else { // 변경사항이 없을때 알림    
            util.Msg.alert(app, "INF-M006");
        }
        
    }
//    doSave();
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doSave(psStatus) {
    var num = app.lookup("dmDtlParam").getValue("NUM");
    if(num == 1){
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {           
                // 저장여부
                mbIsSave = true;          
                // 삭제시 재조회
                if (psStatus == "BOARDDELETE") {              
                    var voHostApp = app.getHostAppInstance();
                    if (voHostApp.hasAppMethod("selectMdiItem")) {
                        voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                    }              
                } else {                
                    // 저장시 재조회를 위한 게시글 시퀀스값 저장            
                    var vnBbsENo = app.lookup("subSave").getMetadata("BBSCTT_ESNTAL_NO");
                    
                    if(ValueUtil.isNull(vnBbsENo)){
                        vnBbsENo = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO");
                    }
                    
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
    //                util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");
    
                    doDtlList("save");
                }
                
            }
        });
    }else{
        // 저장 서브미션 호출
        util.Submit.send(app, "subRplySave", function(pbSuccess) {
            if (pbSuccess) {           
                // 저장여부
                mbIsSave = true;          
                // 삭제시 재조회
                if (psStatus == "REPLYDELETE") {              
                    var voHostApp = app.getHostAppInstance();
                    if (voHostApp.hasAppMethod("selectMdiItem")) {
                        voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                    }              
                } else {  
                    var vnBbsENo = app.lookup("subRplySave").getMetadata("BBSCTT_ESNTAL_NO");
                    var vnBbsReNo = app.lookup("subRplySave").getMetadata("RETE_ESNTAL_NO");
                    
                    if(ValueUtil.isNull(vnBbsENo)){
                        vnBbsENo = util.DataSet.getValue(app, "dsRplyList", 0, "BBSCTT_ESNTAL_NO");
                        vnBbsENo = util.DataSet.getValue(app, "dsRplyList", 0, "RETE_ESNTAL_NO");
                    }
                    
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                    util.DataMap.setValue(app, "dmDtlParam", "RETE_ESNTAL_NO", vnBbsReNo);
            
                    doDtlList("save");
                }        
            }
        });
    }
}


/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    var num = app.lookup("dmDtlParam").getValue("NUM");
    if(num == 1){
        //조회 서브미션 호출
        util.Submit.send(app, "subDetailList", function(pbSuccess) {
    
            if (pbSuccess) {
                //첨부 파일 조회
                app.lookup("cmnMultifileupload").getFiles();
                
                // TODO 권한 처리 필요            
                app.lookup("grpBoardDtl").redraw();
                
                setDtlCrud("BORDREAD");
                
                if (psStatus) {
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
//                    alert("ddd : ");
//    console.log("doDtlList:",app.lookup("dsList").getValue(0, "BRTH_YMD"));
//                    app.lookup("opt5").value = app.lookup("dsList").getValue(0, "BRTH_YMD");
                }
            
            }
            
        });       
    }else{//답글상세보기
        //console.log("NONO"+util.DataMap.getValue(app, "dmDtlParam", 'RETE_ESNTAL_NO'));
        //조회 서브미션 호출
        util.Submit.send(app, "subReDetailList", function(pbSuccess) {
            
            if (pbSuccess) {
                console.log("rplytest");
                //첨부 파일 조회
                app.lookup("cmnMultifileupload2").getFiles();
                
                // TODO 권한 처리 필요            
                app.lookup("grpBoardDtl2").redraw();
                app.lookup("grpBoardDtl4").redraw();
                
                setDtlCrud("RPLYREAD");
                if (psStatus) {
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
            
        });
    }
};

/*
 * "닫기" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e){
    var btn16 = e.control;
    
    selectMdiItem();
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    var num = app.lookup("dmDtlParam").getValue("NUM");
    
    if(num == 1){
        setDtlCrud("BOARDUPDATE");        
    }else{
        setDtlCrud("RPLYUPDATE");  
    }
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    var num = app.lookup("dmDtlParam").getValue("NUM");
    
    if(num == 1){
        util.Msg.confirm(app, "CRM-M002", null, function() {
            util.DataSet.deleteRow(app, "dsList", 0);
            doSave("BOARDDELETE");
        });        
    }else{
        util.Msg.confirm(app, "CRM-M002", null, function() {
            util.DataSet.deleteRow(app, "dsRplyList", 0);
            doSave("REPLYDELETE");
        });
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var num = util.DataMap.getValue(app, "dmDtlParam", "NUM");
    if(num == 1){
        var hostApp = app.getHostAppInstance();
        var voDsBrdDtlList = app.lookup("dsList");
        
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
                    
                    setDtlCrud("BORDREAD");
                });
            } else {
                setDtlCrud("BORDREAD");
            }
            
        }
    } else {
        var hostApp = app.getHostAppInstance();
        var voDsReDtlList = app.lookup("dsRplyList");
        
        var vnRowState = voDsReDtlList.getRowState(0);
        
        // TODO 취소 유효성 처리
        var vbIsModified = false;
        var vsEditVal = app.lookup("cmnHtmlEditor2").getValue();
        
        if (vnRowState == 2) { // 신규등록
        
            if (!ValueUtil.isNull(vsEditVal)) { // 내용 체크
                vbIsModified = true;
            } 
            else if (!ValueUtil.isNull(app.lookup("ipbBbscttTtlNm2").value)) { // 제목 체크
                vbIsModified = true;
            }
            
            if (vbIsModified) {
                // 신규등록 화면에서 취소시 화면전환
                util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl2").fieldLabel, function() {
                    selectMdiItem();
                });
            } else {
                selectMdiItem();
            }
            
        } else {
            if (voDsReDtlList.isModified()) {
                vbIsModified = true;
            } else if (vsEditVal != voDsReDtlList.getValue(0, "RETE_CN")) {
                vbIsModified = true;
            }
            
            if (vbIsModified) {
                util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl2").fieldLabel, function() {
                    // 데이터 셋 초기값 전환
                    voDsReDtlList.revert();
                    
                    var voDmColData = app.lookup("dmDtlParam");
                    
                    // 바인딩된 데이터맵 초기화
                    var dmCol = voDmColData.getHeaders().length;
                    var hdr = voDmColData.getHeaders();
                    for(var i=0; i<dmCol; i++){
                        var ColNm = hdr[i].getName();
                    }
                    
                    util.Control.redraw(app, "grpBoardDtl");
                    
                    setDtlCrud("RPLYREAD");
                });
            } else {
                setDtlCrud("RPLYREAD");
            }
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
 * "답변쓰기" 버튼(btnReply2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReply2Click(e){
    var btnReply2 = e.control;
    var voDmReParam = app.lookup("dmRplyParam");
    
    var num = app.lookup("dmDtlParam").getValue("NUM");
    if(num == 2) return false; //답글일경우 false처리
    util.DataMap.setValue(app, "dmDtlParam", "NUM", 2);
    
    var reNo = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO");
    util.DataMap.setValue(app, "dmRplyParam", "BBSCTT_ESNTAL_NO", reNo);
    
    voDmReParam.setValue("FRST_REG_DT", util.DataMap.getValue(app, "dmLogin", "strToday"));
    voDmReParam.setValue("BRTH_YMD", util.DataMap.getValue(app, "dmLogin", "loginBir"));
    voDmReParam.setValue("CNTN_IP_ADDR", util.DataMap.getValue(app, "dmLogin", "loginIp"));
    voDmReParam.setValue("EML_ADDR_ENCPT", util.DataMap.getValue(app, "dmLogin", "loginEmail"));
    
    setDtlCrud("RESCREATE");
    
}

/*
 * "상담이력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
//    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsList", "연계상담 게시판" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//        
//    });  
}

/*
 * "메일발송" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e){
    var btn18 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}

/*
 * "문자발송" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e){
    var btn19 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}
