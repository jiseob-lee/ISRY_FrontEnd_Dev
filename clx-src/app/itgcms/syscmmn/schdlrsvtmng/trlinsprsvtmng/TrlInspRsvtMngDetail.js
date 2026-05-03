/************************************************
 * @파일명 : TrlInspRsvtMngDetail.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 8:23:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// 화면 타입
var type = "";

// 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
// 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
var taskwkSeCd = "";

var searchKey = "";
var voDmDtlParam = "";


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
 * 필수 입력사항 체크
 */
function validate() {
    
        
    var vbIsModified = false;
    
    if(util.FreeForm.isModified(app, "grpBoardDtl")){
        vbIsModified = true;
    } else if(util.Grid.isModified(app, "grdList")){
        vbIsModified = true;
    }
    
    console.log(vbIsModified);
    
    if(!vbIsModified){
        
        util.Msg.alert(app, "INF-M006");
        return false;
    }
    
    // 폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    
    if (type == "UPDATE") {
        
        // 수정
        voDmDtlParam.setValue("VIEW_TYPE", "u");
        voDmDtlParam.setValue("TRL_INSP_RSVT_MNG_NO", searchKey);
        
        // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
        util.Control.redraw(app, "grpBoardDtl");
        
    } else if (type == "DELETE") {
        
        // 삭제
        voDmDtlParam.setValue("VIEW_TYPE", "d");
        
    }
    
    return true;
    
}


/**
 * 상세 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {
    
    //상세 조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
        
        // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
        util.Control.redraw(app, "grpBoardDtl");
        
    });
}



/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    if(!validate()) return;
    
    console.log("send data : " + app.lookup("dsTrlInspList").getRowDataRanged());
    //저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
//            doList("save");
            app.close("save");
        }
    });
}

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} type 게시글 상세 조회 타입
 */
function setDtlCrud(type, taskwkSeCd) {
    
    if (type == "CREATE") {
        
        // 등록
        
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnSave", "btnClose"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    } else if (type == "READ") {
        
        // 상세
        
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnClose"]);
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
    } else if (type == "UPDATE") {
        
        // 수정
        
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnClose"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    }
    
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
    
    // 화면 타입 > 등록, 수정, 삭제
    type = voInitValue["type"];
    
    // 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
    // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    taskwkSeCd = voInitValue["taskwkSeCd"];
    
    // 상세일 경우 조회 key
    searchKey = voInitValue["searchKey"];
    
    voDmDtlParam = app.lookup("dmDetail");
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            // 서버 년월일 기본값 적용(현재년도)
            var vsSysDate = util.DataMap.getValue(app, "dmInitInfo", "strSysDate");
            var vsUserId = util.DataMap.getValue(app, "dmInitInfo", "USER_ID");
            var vsUserNm = util.DataMap.getValue(app, "dmInitInfo", "USER_NM");
            
            
            voDmDtlParam.clear();
            
            // 화면 처리
            if (type == "CREATE") { // 신규 등록
                
                // 일시 기본값 적용(현재년도)
                var insertRowData = {
                    RSVT_YMD: vsSysDate,
                    REG_YMD: vsSysDate,
                    USER_ID: vsUserId,
                    CLR_NM: vsUserNm,
                    RSVT_CHRCTR_SNDNG_YN:"N"
                }
                
                app.lookup("dsList").addRowData(insertRowData);
                
                app.lookup("dsTrlInspList").addRow();
                
                // 수정일때도 적용
                app.lookup("dsTrlInspList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
                
                                
                // 등록, 상세, 수정, 삭제 타입
                voDmDtlParam.setValue("VIEW_TYPE", "i");
                
                
                setDtlCrud(type, taskwkSeCd);
                
            } else if (type == "READ") { // 상세 진입
                
                // 상세인 경우 실제 데이터 조회
                voDmDtlParam.setValue("VIEW_TYPE", "r");
                voDmDtlParam.setValue("TRL_INSP_RSVT_MNG_NO", searchKey);
                
                // 상세 조회
                doDetail();
                console.log("TRL_INSP_RSVT_MNG_NO = " + searchKey);
                setDtlCrud(type, taskwkSeCd);
                
            }
            
            // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
            util.Control.redraw(app, "grpBoardDtl");
            
            
        }
        
    });
}


function trlInspListCheck(){
    
            
    // 선택된 심리검사 그룹 넘버 셋팅
    var voDsTrlInspList = app.lookup("dsTrlInspList");
    
    
    for(var i=0; i < voDsTrlInspList.getRowCount(); i++){
        voDsTrlInspList.getRow(i).setValue("INDEX_SN", i+1);
        
        if(voDsTrlInspList.getRow(i).getValue("TRL_INSP_RSVT_MNG_NO") == "" || voDsTrlInspList.getRow(i).getValue("TRL_INSP_RSVT_MNG_NO") == null){
            voDsTrlInspList.getRow(i).setValue("TRL_INSP_RSVT_MNG_NO", searchKey);
        }
    }
    
    console.log(voDsTrlInspList.getRowDataRanged());
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        
        app.lookup("dsTrlInspList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
        
        doSave();
    });
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e) {
    var btnUpdate = e.control;
    type = "UPDATE";
    setDtlCrud(type, taskwkSeCd);
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        util.DataSet.deleteRow(app, "dsList", 0);
    
        type = "DELETE";
    
        doSave();
    });
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    type = "READ";
    setDtlCrud(type, taskwkSeCd);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    app.close();
}




/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    
    var vsMcmb = app.lookup("cmb1");
    var vsScmb = app.lookup("cmb2");
    
    if(vsMcmb.value == null || vsMcmb.value == ""){
        vsScmb.value = "";
    }
    
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeInsert(e){
    var comBtnGrid1 = e.control;
    
    var vnRowCnt = app.lookup("dsTrlInspList").getRowCount();
    
    //trlInspListCheck();
    
    if(vnRowCnt > 4){
        e.preventDefault();
        util.Msg.alert(app, "최대 5개 행까지 추가할 수 있습니다.");
    }
    
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e){
    var comBtnGrid1 = e.control;
    
    var vnRowCnt = app.lookup("dsTrlInspList").getRowCount();
    
    //trlInspListCheck();

    if(vnRowCnt == 1){
        e.preventDefault();
        util.Msg.alert(app, "최소 1개의 심리검사를 입력해야 합니다.");
    }
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e){
    var comBtnGrid1 = e.control;
    trlInspListCheck();

}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e){
    var comBtnGrid1 = e.control;
    trlInspListCheck();
}
