/************************************************
 * @파일명 : CscRegPop.js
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
var viewType = "";

// 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
// 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
var taskwkSeCd = "";

var userId = ""
var instNo = ""

var cscEsntalNo = "";


var voDmDtlParam = "";


//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 필수 입력사항 체크
 */
function validate() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpBoardDtl", "MSG")) return false;
    
    // 그룹 내 컬럼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    
    return true;
    
}


/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    if(!validate()) return;
    
    //저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            app.close("save");
        }
    });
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


function setDtlTaskwkSeView() {
    
    
    var taskwkSeNm = "";
    
    console.log("taskwkSeCd = " + taskwkSeCd);
    
    //청소년상담복지센터(CYS-NET : U02), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    if(taskwkSeCd == "U02"){
        
        taskwkSeNm = "상담실";
        
    }else if(taskwkSeCd == "U04"){
        
        taskwkSeNm = "쉼터";
    }
    
    
    
    app.lookup("comFormTitle").title = taskwkSeNm + "등록";
    app.lookup("grpBoardDtl").fieldLabel = taskwkSeNm + "등록";
    
    
    app.lookup("opt25").text = taskwkSeNm + "코드";
    app.lookup("opt28").text = taskwkSeNm + "명칭";
    app.lookup("ipb3").fieldLabel = taskwkSeNm + "명칭";
        
    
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
    viewType = voInitValue["viewType"];
    
    
    // 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
    // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    taskwkSeCd = voInitValue["taskwkSeCd"];
    
    // 상담실 일렬번호
    cscEsntalNo = voInitValue["cscEsntalNo"];
    
    
    userId = voInitValue["userId"];
    instNo = voInitValue["instNo"];
    
        
    
    voDmDtlParam = app.lookup("dmDetail");
    
    
    setDtlTaskwkSeView();
    
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            
            voDmDtlParam.clear();
                
            setDtlCrud(viewType, taskwkSeCd);
            
            // select box 초기값 셋팅
            //util.Control.setValue(app, "cmb1", "00");
            app.lookup("cmb2").selectItem(0);
        
            // 화면 처리
            if (viewType == "CREATE") { // 신규 등록
                                      
                
                app.lookup("grpBoardDtl").getLayout().setRowVisible(0, false);
                        
                // 등록, 상세, 수정, 삭제 타입
                voDmDtlParam.setValue("VIEW_TYPE", "i");
                
                
                // 일시 기본값 적용(현재년도)
                var insertRowData = {
                    INST_NO: instNo,
                    TASKWK_SYS_SE_CD: taskwkSeCd,
                    USER_ID: userId
                }
                
                app.lookup("dsList").addRowData(insertRowData);
        //        app.lookup("dsList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
                        
                                
            } else if (viewType == "READ") { // 상세 진입
                    
                    
                    app.lookup("grpBoardDtl").getLayout().setRowVisible(0, true);
                    
                    // 상세인 경우 실제 데이터 조회
                    voDmDtlParam.setValue("VIEW_TYPE", "r");
                    voDmDtlParam.setValue("INST_NO", instNo);
                    voDmDtlParam.setValue("USER_ID", userId);
                    voDmDtlParam.setValue("TASKWK_SYS_SE_CD", taskwkSeCd);
                    voDmDtlParam.setValue("CSC_ESNTAL_NO", cscEsntalNo);
                    
                    // 상세 조회
                    doDetail();
            }
            
            // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
            util.Control.redraw(app, "grpBoardDtl");
                    
        }
        
    });
    
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doSave();
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick2(e){
    var btnUpdate = e.control;
    viewType = "UPDATE";
    setDtlCrud(viewType, taskwkSeCd);
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick2(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        util.DataSet.deleteRow(app, "dsList", 0);
    
        viewType = "DELETE";
    
        doSave();
    });
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick2(e){
    var btnRestore = e.control;
    viewType = "READ";
    setDtlCrud(viewType, taskwkSeCd);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick2(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick3(e){
    var btnClose = e.control;
    app.close();
}
