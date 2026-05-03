/************************************************
 * @파일명 : DocMySelfDetail.js
 * @프로그램명 :  
 * @작성자 : Song.Tae.Soo
 * @작성일자: 2022. 5. 16. 오후 1:18:37
 * @수정로그 : 
 * [일자, 수정자] 내용 
 - 디자인 : Kim.Myeong.Hee 2022-07-28
 ************************************************/

var util = createCommonUtil();

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            // TODO 권한 처리 필요     
             
            app.lookup("grpBoardDtl").redraw();
            setDtlCrud("READ");
            
            var cmnMultifileupload = app.lookup("cmnMultifileupload");
            
            var atfIno = util.DataSet.getValue(app, "dsList", 0, "ATFINO");
            
            if (atfIno != "") {
                cmnMultifileupload.setAppProperty("atfino", atfIno);
                cmnMultifileupload.setAppProperty("atcmflClNm", "0");
                cmnMultifileupload.callAppMethod("getFiles");
            } else {
                cmnMultifileupload.setAppProperty("atfino", "");
                cmnMultifileupload.setAppProperty("atcmflClNm", "0");
                cmnMultifileupload.callAppMethod("getFiles");
            }
            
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
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsList = app.lookup("dsList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "CREATE") {
        voDsList.clear();
        voDmDtlParma.clear();
        var vcfld = app.lookup("cmnMultifileupload");
        vcfld.atfino = "";
        voDsList.insertRowData(0, true, poData);
        
    } else if (psType == "READ") {
        doDtlList();
    }
    
    setDtlCrud(psType);
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    
    var vcGrpCont = app.lookup("grpCont");
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        util.Control.setVisible(app, false, ["btnRestore", "btnSave"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
    } else {
        var vcEditer = app.lookup("cmnHtmlEditor");
        var vsSeltContVal = util.DataSet.getValue(app, "dsList", 0, "DOC_INO_CN");
        
        if (psType == "UPDATE") {
            
            // TODO 권한 처리 필요            
            
            // 수정시 editor에 데이터 삽입
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
        } else {
            var vcfld = app.lookup("cmnMultifileupload");
            vcfld.ready();
            vcfld.removeAllFiles();
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
            app.lookup("grpBoardDtl").getLayout().setRowVisible(0, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(1, false);
            app.lookup("grpBoardDtl").redraw();
        } 
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnRestore", "btnSave"]);
    }
    
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    app.lookup("dmSave").clear();
    util.Control.redraw(app, "grpData");
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    saveControl("SAVE");
}

function saveControl(psType) {
    
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vsContent = vcHtmlEdit.getValue();
    var vcfld = app.lookup("cmnMultifileupload");
    
    
    // 에디터 저장.
    util.DataSet.setValue(app, "dsList", 0, "DOC_INO_CN", vsContent);
    util.DataSet.setValue(app, "dsList", 0, "IOBX_SE_CD", "S");
    var ttlNm = util.DataSet.getValue(app, "dsList", 0, "INO_DOC_TTL_NM");
    if ("" == ttlNm || null == ttlNm) {
        util.Msg.alert(app, "제목을 입력해 주세요.");
        return;
    }
    if ("" == vsContent || null == vsContent) {
        util.Msg.alert(app, "내용을 입력해주세요.");
        return;
    }
    if(2000 < vsContent.length){
        util.Msg.alert(app, "내용이 너무 깁니다. \n한글기준 2,000자 까지만 입력이 가능합니다.");
        return;
    }
    //유효성 체크
    if (!util.validate(app, "grpDetail")) return;
    
    // 내게 쓴 문서함 기준이라. UPDATE와 SVAE 의 차이가 없을 듯.
    if (util.DataSet.getValue(app, "dsList", 0, "INO_DOC_ESNTAL_NO") == "") {
        util.Msg.confirm(app, "CRM-M001", null, function() {
            util.DataSet.setValue(app, "dsList", 0, "TYPE", "SAVE");
            vcfld.send(doSave);
        });
    } else {
        util.Msg.confirm(app, "CRM-M001", null, function() {
            util.DataSet.setValue(app, "dsList", 0, "TYPE", "UPDATE");
            vcfld.send(doSave);
        });
    }
    
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    var vcfld = app.lookup("cmnMultifileupload");
    
    util.DataSet.setValue(app, "dsList", 0, "ATFINO", vcfld.atfino);
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        
        if (pbSuccess) {
            // 저장여부
            mbIsSave = true;
            // 재조회
            var hostApp = app.getHostAppInstance();
            if (hostApp.hasAppMethod("selectMdiItem")) {
                hostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                app.lookup("dsList").clear();
                util.Control.redraw(app, "grpData");
            }
            
            if (hostApp.hasAppMethod("selectMdiItem")) {
                hostApp.callAppMethod("selectMdiItem", 1);
            }

        }
    });
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    setDtlCrud("READ");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    util.DataSet.setValue(app, "dsList", 0, "TYPE", "DELETE");
    util.Msg.confirm(app, "CRM-M002", null, function() {
        doSave();
    });
    
}
