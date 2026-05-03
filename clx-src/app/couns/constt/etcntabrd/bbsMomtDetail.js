/************************************************
 * @파일명 : bbsMomtDetail.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 22. 오전 9:42:36
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-08
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mod = "";              // CRUD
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
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "CREATE") {
        
        voDmDtlParma.clear();
        
        var currentDay = moment().format("YYYYMMDD");
        var loginNm = util.Auth.getUserInfo(app, "USER_NM");
        
        console.log(currentDay + "  |  " + loginNm);
        
        app.lookup("opt1").value = loginNm;
        app.lookup("dtiWrtDt").value = currentDay;
        
    } else if (psType == "READ") {
        
        console.log("test2::"+util.DataMap.getValue(app, "dmDtlParam", "INDEX_SN"));
        
    }
    
    setDtlCrud(psType);
    
}
exports.setDtlData = setDtlData;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            //첨부 파일 조회
            app.lookup("cmnsinglefileupload1").getFiles();
            app.lookup("cmnMultifileupload").getFiles();
            
            // TODO 권한 처리 필요            
            app.lookup("grpBoardDtl").redraw();
            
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

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    
    mod = psType;
    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        util.Control.setVisible(app, true, ["btnRevise", "btnDelete", "btn16"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
        doDtlList();
        
    } else if (psType == "CREATE") {
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        util.Control.setVisible(app, true, ["btnSave","btn16"]);
        util.Control.setVisible(app, false, ["btnRevise","btnDelete","btnRestore"]);
        
    } else if (psType == "UPDATE") {
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btn16"]);
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
        
    }
        
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doSave(psStatus) {
    
    if (mod == "CREATE") {
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                
                var resultVal = app.lookup("subSave").getMetadata("resultVal");
                
                if (resultVal == "1") {
                    
                    // 전체 value 삭제
                    app.lookup("dmChmtDtl").reset();
                    app.lookup("cmnsinglefileupload1").removeAllFiles();
                    app.lookup("cmnMultifileupload").removeAllFiles();
                    
                    // 등록 페이지 → 목록 페이지로 이동
                    var voHostApp = app.getHostAppInstance();
                    
                    if(voHostApp.hasAppMethod("selectMdiItem")) {
                        
                        voHostApp.callAppMethod("selectMdiItem", 1, true);
                        
                    }
                    
                } else {
                    
                    util.Msg.alert(app, "등록이 되지 않았습니다.\n관리자에게 문의하세요", null, null, "안내");
                    
                }
                
            }
            
        });
        
    } else if (mod == "UPDATE") {
        // 수정 서브미션 호출
        util.Submit.send(app, "subUpdate", function(pbSuccess) {
            if (pbSuccess) {
                
                var resultVal = app.lookup("subUpdate").getMetadata("resultVal");
                
                if (resultVal == "1") {
                    
                    setDtlCrud("READ");
                    
                } else {
                    
                    util.Msg.alert(app, "수정이 되지 않았습니다.\n관리자에게 문의하세요", null, null, "안내");
                    
                }
                
            }
            
        });
        
    }
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    var vcSsumFile = app.lookup("cmnsinglefileupload1");        // 썸네일 파일 
    var vcMultiFile = app.lookup("cmnMultifileupload");         // 첨부파일
    var vbIsModified = "";                                      // 변경여부
    
    if (vcSsumFile.isFileModified() || vcMultiFile.isFileModified()) {
        
        vbIsModified = true;
        
    } else {
        
        vbIsModified = false;
        
    }
    
    if(vbIsModified) {
        
        console.log("변경 사항 있다");
        vcSsumFile.send(regSingleFile);
        
    } else {
        
        util.Msg.alert(app, "첨부파일을 등록해주세요.", null, null, "안내");
        
    }

}

function regSingleFile() {
    
    var vcSsumFile = app.lookup("cmnsinglefileupload1");
    var atfino = vcSsumFile.getAppProperty("atfino");
    
    console.log("첨부파일번호 === " + atfino);
    
    if (atfino != null && atfino != "") {
        
        var vcMutilFile = app.lookup("cmnMultifileupload");
        vcMutilFile.setAppProperty("atfino", atfino);
        
        vcMutilFile.send(doSave);
        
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
        
        util.Submit.send(app, "subDelete", function(){
            
            var resultVal = app.lookup("subDelete").getMetadata("resultVal");
            
            if (resultVal == "1") {
                
                // 전체 value 삭제
                app.lookup("dmChmtDtl").reset();
                app.lookup("cmnsinglefileupload1").removeAllFiles();
                app.lookup("cmnMultifileupload").removeAllFiles();
                
                // 등록 페이지 → 목록 페이지로 이동
                var voHostApp = app.getHostAppInstance();
                
                if(voHostApp.hasAppMethod("selectMdiItem")) {
                    
                    voHostApp.callAppMethod("selectMdiItem", 1, true);
                    
                }
                
            } else {
                
                util.Msg.alert(app, "삭제가 되지 않았습니다.\n관리자에게 문의하세요", null, null, "안내");
                
            }
            
        });
        
    });
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    util.Control.setReadOnly(app, true, "grpBoardDtl");
        
    util.Control.setVisible(app, true, ["btnRevise", "btnDelete", "btn16"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
    
}

/*
 * "목록" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e){
    var btn16 = e.control;
    
    app.lookup("dmChmtDtl").reset();
    app.lookup("cmnsinglefileupload1").removeAllFiles();
    app.lookup("cmnMultifileupload").removeAllFiles();
    
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
        
        mbIsSave = false;
    }
}