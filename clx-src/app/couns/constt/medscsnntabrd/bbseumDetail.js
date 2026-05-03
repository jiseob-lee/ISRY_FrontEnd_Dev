/************************************************
 * @파일명 : bbseumDetail.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 28. 오후 1:30:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var msBrdDtlType = "READ";
//=================================================================================
// [Function]
//================================================================================= 


/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            
            console.log("AAA4 !!! 업무역할===> ")
            console.log("AAA4 RoleCd::"+util.DataMap.getValue(app, "dmRoleCd", "loginRoleCd"));
            
            var ymd = util.DataSet.getValue(app, "dsBoardList", 0, "REG_DT");
            var consttId = util.DataSet.getValue(app, "dsBoardList", 0, "CONSTT_ID");
            
            util.DataMap.setValue(app, "dmCouns", "WORK_YMD", ymd);
            util.DataMap.setValue(app, "dmSaveCounselor", "CONSTT_ID", consttId);
            counselorlist();
            // TODO 권한 처리 필요            
            app.lookup("grpBoardDtl").redraw();
            setDtlCrud("BRDREAD");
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
/**
 * 답글상세 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doResList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        //조회 서브미션 호출
        util.Submit.send(app, "subSelectRespodDetail", function(pbSuccess) {
            
            if (pbSuccess) {
                console.log("subSelectRespodDetail");
                // TODO 권한 처리 필요            
                app.lookup("grpDetail").redraw();                
                setDtlCrud("RESREAD");
                if (psStatus == "save") {
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
        });     
    });
}

/**
 * 사용자 아이디,이름,아이피 데이터셋에 세팅
 * 
 */
function userInfo(num){
    // 사용자명, 아이디 삽입
    var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
    var voUserId = util.Auth.getUserInfo(app, "USER_ID");
    var voUserIp = util.DataMap.getValue(app, "dmIp", "CNTN_IP_ADDR");
    if(num == 1){
        util.DataSet.setValue(app, "dsBoardList",0, "WRTR_NM_ENCPT", voUserNm);
        util.DataSet.setValue(app, "dsBoardList",0, "WRTR_ID", voUserId);
        util.DataSet.setValue(app, "dsBoardList",0, "CNTN_IP_ADDR", voUserIp);        
    }else{
        util.DataSet.setValue(app, "dsDtlReply",0, "WRTR_NM_ENCPT", voUserNm);
        util.DataSet.setValue(app, "dsDtlReply",0, "WRTR_ID", voUserId);
        util.DataSet.setValue(app, "dsDtlReply",0, "CNTN_IP_ADDR", voUserIp);
    }
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doDtlSave(psStatus) {
    var num = app.lookup("dmDtlParam").getValue("NUM");
    if (num == 1){    
        console.log("sssssssss1");    
        // 저장 서브미션 호출
        util.Submit.send(app, "subDtlSave", function(pbSuccess) {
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
                    var vnBbsENo = app.lookup("subDtlSave").getMetadata("BBSCTT_ESNTAL_NO");
                    console.log("게시글번호"+vnBbsENo);
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                
                    doDtlList("save");
                }
                
            }
        });
    }else{
        console.log("sssssssss0");
        util.Submit.send(app, "subRespodSave", function(pbSuccess){
            if (pbSuccess) {
                console.log("sssssssss1");
                // 저장여부
                mbIsSave = true;
                // 삭제시 재조회
                if (psStatus == "DELETE") {
                    console.log("ssssssssD1");
                    var voHostApp = app.getHostAppInstance();
                    if (voHostApp.hasAppMethod("selectMdiItem")) {
                        voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                    }
                } else {
                     // 저장시 재조회를 위한 게시글 시퀀스값 저장       
                    console.log("SSssssssss2");      
                    var vnBbsENo = app.lookup("subRespodSave").getMetadata("BBSCTT_ESNTAL_NO");
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                    console.log("sssssssss3");
                    doResList("save");
                }
            }
            
        });
        console.log("ssssssssD2");
    }
}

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
    
    if (psType == "BRDCREATE") {
        util.Control.reset(app, "cmnHtmlEditor");
        
        // 첨부파일 목록을 제거합니다.
        app.lookup("cmnMultifileupload").removeAllFiles();
        
        voDsBrdDtlList.clear();
        voDsBrdDtlList.insertRowData(0, true, poData);
        util.Control.redraw(app, "grpBoardDtl");
        
        setDtlCrud(psType);
    } else {       
       util.Submit.send(app, "subOnload", function(){
            if(psType == "BRDREAD"){
                console.log("setDtlData BRDREAD");
                doDtlList(psType);
            }else if(psType == "RESREAD"){
                console.log("setDtlData RESREAD");
                doResList(psType);
            }
        });      
    }
    
    setDtlCrud(psType);
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var vcGrpCont = app.lookup("grpCont");//게시글내용그룹
    var vcGrpContNm3 = app.lookup("grpContNm3");//답글상세내용그룹
    var vcEditer = app.lookup("cmnHtmlEditor");    
    var vcGrpContNm2 = app.lookup("grpContNm2");
    var num = app.lookup("dmDtlParam").getValue("NUM");

    if(num == 1){
        var vcEditer = app.lookup("cmnHtmlEditor");
        if (psType == "BRDREAD") {  //게시글 상세
            var conId = util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID");
            var logId = util.Auth.getUserInfo(app, "USER_ID");
            var RoleCd = util.DataMap.getValue(app, "dmRoleCd", "loginRoleCd");            
            console.log("RoleCd UUUU !!! ===>"+conId);
            console.log("RoleCd UUUU00 !!! ===>"+RoleCd);            
            var memo = app.lookup("dsBoardList").getValue(0, "MEMO_NM");
            if(memo != null && memo != ""){
                var vcGrp = app.lookup("grpBoardDtl").getLayout();
                vcGrp.setRowVisible(7, true);
            } else {
                var vcGrp = app.lookup("grpBoardDtl").getLayout();
                vcGrp.setRowVisible(7, false);
            }
            //상담원할당, 위기관리, 메모  visible
            var vcGrp = app.lookup("grpBoardDtl").getLayout();
            vcGrp.setRowVisible(6, true);
            
            // editor 숨김처리 및 html 스니펫 출력
            vcGrpCont.getLayout().setRowVisible(0, true);
            vcGrpCont.getLayout().setRowVisible(1, false);
            util.Control.setVisible(app, false, ["btnRestore", "btnSave", "grpBoardDtl2", "grpReply"]); // 버튼,그룹 숨김
            util.Control.setVisible(app, true, ["btnRevise", "btnDelete", "grpBoardDtl", "btnReply2"]); //버튼,그룹 보여짐
            util.Control.setEnable(app, false, ["cmnMultifileupload", "grp9", "grp11", "cmnAutoHeightTextarea1"]);
            app.lookup("cmb1").focus();
        }else{
            if (psType == "BRDUPDATE") {    
                var vsSeltContVal = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_CN");
                // 수정시 editor에 데이터 삽입
                // 렌더링 완료 후 동작(에디터 load 이후)
                var vcEditer = app.lookup("cmnHtmlEditor");
                //              util.Control.setReadOnly(app, false, "grpBoardDtl");    /* 게시글 */
                util.Control.setReadOnly(app, false, "grpCont1");
                util.Control.setVisible(app, false, ["grpCont2"]);            
                vcGrpCont.getLayout().setRowVisible(0, false);
                vcGrpCont.getLayout().setRowVisible(1, true);     
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue(vsSeltContVal);
                });
                util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
                util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);                
                util.Control.setEnable(app, true, ["cmnMultifileupload", "grp9", "grp11", "cmnAutoHeightTextarea1"]);
                util.Control.setEnable(app, true, ["dti2", "cmb1", "cmb4", "txa1"]);                    
            }else if(psType == "BRDCREATE"){                
                console.log("등록임다");
                msBrdDtlType = "CREATE";
                var vcEditer = app.lookup("cmnHtmlEditor");
                util.Control.setReadOnly(app, false, "grpBoardDtl");
                util.Control.setVisible(app, false, ["grpCont2"]);
            
                vcGrpCont.getLayout().setRowVisible(0, false);
                vcGrpCont.getLayout().setRowVisible(1, true);
                
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue("");
                });
            }
        } 
// num : 2 === 답글                   
    }else{   
// 답글 상세 페이지                             
        if(psType == "RESREAD"){
            var conId = util.DataSet.getValue(app, "dsDtlReply", 0, "WRTR_ID");
            var logId = util.Auth.getUserInfo(app, "USER_ID");
            var RoleCd = util.DataMap.getValue(app, "dmRoleCd", "loginRoleCd");
            
            console.log(conId+"::/::"+logId);
            
            console.log("UUUU2 게시글 및 답글 구분===>"+num);  
            var conId = util.DataSet.getValue(app, "dsDtlReply", 0, "WRTR_ID");    /* 상담원아이디 */
            var logId = util.Auth.getUserInfo(app, "USER_ID");
          
            console.log("logId AAAAA9 ++ !!! ===>"+logId);  
            app.lookup("ipbBbscttTtlNm2").focus();
            app.lookup("grpCont2").redraw();
            app.lookup("grpCont1").redraw();
            util.Control.setVisible(app, true, "grpCont2");  
            util.Control.setReadOnly(app, true, "grpCont2");
            util.Control.setReadOnly(app, true, "grpCont1");
            util.Control.setVisible(app, true, ["btnList"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore", "grpReply"]);         // 저장, 취소 버튼
            util.Control.setVisible(app, true, ["btnRevise", "grpBoardDtl2", "btnDelete"]);     // 수정버튼, 삭제버튼
            
            vcGrpCont.getLayout().setRowVisible(0, true);          /* 게시글  */
            vcGrpCont.getLayout().setRowVisible(1, false);      
            vcGrpContNm3.getLayout().setRowVisible(0, true);         /* 답글 !!! 3 */
            vcGrpContNm3.getLayout().setRowVisible(1, false);     
        }else{            
            if(psType == "RESUPDATE"){
               
                msBrdDtlType = "UPDATE";
                app.lookup("ipb1").focus();              /* 답글 제목에 커서 위치 */   
                // TODO 권한 처리 필요                            
                console.log("BBBB1 !! 답글수정2");
                var vcEditer = app.lookup("cmnHtmlEditor3");
                var vsSeltContVal = util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_CN");  /* 답글  */
                util.Control.setReadOnly(app, false, "grpCont2");
                util.Control.setReadOnly(app, false, "grpData");           /* 답글 전체 */
                    
                // 수정시 editor에 데이터 삽입
                // 렌더링 완료 후 동작(에디터 load 이후)
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue(vsSeltContVal);                
                });
                util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
                util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);                                    
            }
            if(psType == "RESCREATE"){   
//              msBrdDtlType = "CREATE";
                var voDsDtlReply = app.lookup("dsDtlReply");
                voDsDtlReply.clear();
                voDsDtlReply.addRow();          /* addRow 처리 */
           }     
             
            util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "grpBoardDtl2"]);
            util.Control.setVisible(app, true, ["btnSave", "btnRestore", "grpReply"]);
            console.log("BBBBB1 !! ===>");
            var vcGrpContNm2 = app.lookup("grpContNm2");     /* 답글 내용 !! 2 */
            vcGrpContNm2.getLayout().setRowVisible(1, true);
            vcGrpContNm2.getLayout().setRowVisible(0, false);
            userInfo(num);
            app.lookup("grpBoardDtl3").redraw();     /* 답글 */    
            app.lookup("ipb1").focus();              /* 답글 제목에 커서 위치 */        
            
        }      
    } 
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    var voHostApp = app.getHostAppInstance();
    //답변쓰기 화면일때 화면,버튼 되돌리기
    util.Control.setVisible(app, true, ["grpDetail", "btnRevise", "btnDelete"]);
    util.Control.setVisible(app, false, ["grpReply", "btnSave", "btnRestore"]);
    
    //목록 페이지로 이동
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
    var num = app.lookup("dmDtlParam").getValue("NUM");
    if(num == 1){
        setDtlCrud("BRDUPDATE");       
    }else{   
        util.Submit.send(app, "subReOnload", function(){            
            setDtlCrud("RESUPDATE");
        });
    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    util.Submit.send(app, "subOnload", function(){
        
    });
    var voInitValue = app.getHostProperty("initValue");
    
//    if(voInitValue.BoardEumNo != null && voInitValue.BoardEumNo != undefined){
	app.lookup("dmDtlParam").setValue("NUM", 1);
	app.lookup("dmDtlParam").setValue("BBSCTT_ESNTAL_NO", voInitValue.BoardEumNo);
	doDtlList();
}

/*
 * "저장" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    //위기관리 저장
        var crisis = app.lookup("cmb4").value
        if(crisis != null && crisis != ""){
            util.Submit.send(app, "subInsertCrisis", function(pbSuccess){
               if(pbSuccess){
                      doDtlList("save");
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
    
    var vcEditer = app.lookup("cmnHtmlEditor");//에디터
    var vcfld = app.lookup("cmnMultifileupload");//첨부파일
    var vsContent = vcEditer.getValue();//에디터값
    
    var num = app.lookup("dmDtlParam").getValue("NUM"); // 1:게시글, 2:답글
    
     console.log("SSSS0000num====>"+num);

    if(num == 1){   //게시판 저장

        console.log("SSSS00001");
        // 입력 프리폼 유효성 체크
        if (!util.validate(app, "grpBoardDtl")) return false;
        
        console.log("SSSS00002");
        
        // 에디터값 변경사항 체크(에디터 사용시에만 적용)
        var vcEditer = app.lookup("cmnHtmlEditor");
        var vsContent = vcEditer.getValue();
        var vcfld = app.lookup("cmnMultifileupload");//첨부파일
        var vsTitle = util.Control.getValue(app, "ipbBbscttTtlNm");
        var vsBeforeCn = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_CN");
        var vsBeforeTi = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_TTL_NM");
        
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
        console.log("vbIsModified4...."+vbIsModified);
        if(!vbIsModified) return false;
        
        var byte = 0;
        for (var i=0; i<vsContent.length; i++){
            (vsContent.charCodeAt(i) > 127 ? byte+=3 : byte++);        
        }
        console.log("dddddd:"+byte);
        if(byte > 65000){
            util.Msg.alert(app, "입력한 내용이 너무 깁니다.");
            return false;            
        }        
        if(vbIsModified){ // 변경사항이 있을때 저장 작업    
            // 저장시 에디터 값 데이터셋 삽입
            util.DataSet.setValue(app, "dsBoardList", 0, "BBSCTT_CN", vsContent);
            console.log("SSSS1111");
            vcfld.send(doDtlSave);
        }    
    }else{                     //답글 저장
        console.log("NUM ===>"+num); 
        var vsContent3 = app.lookup("cmnHtmlEditor3").getValue();
        var vsTitle3 = util.Control.getValue(app, "ipb1");
        var vsBeforeCn = util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_CN");
        
        var vsDsDtlReply = app.lookup("dsDtlReply");
        var vsBbsNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
        var vsRetNo = util.DataMap.getValue(app, "dmDtlParam", "RETE_ESNTAL_NO");
        var vcfld = app.lookup("cmnMultifileupload3");//첨부파일
        
        var vbIsModified = false;
        if(vsDsDtlReply.isModified()){
            vbIsModified = true;
        } else if(vcfld.isFileModified()){
            vbIsModified = true;
        } else if(vsContent3 != vsBeforeCn){
            vbIsModified = true;
        }
        var byte = 0;
        for (var i=0; i<vsContent3.length; i++){
            (vsContent3.charCodeAt(i) > 127 ? byte+=3 : byte++);        
        }
        console.log("CCC byte ===>"+byte);
        if(byte > 65000){
            util.Msg.alert(app, "입력한 내용이 너무 깁니다.");
            return false;            
        }
        if(vbIsModified){ // 변경사항이 있을때 저장 작업    
            // 저장시 에디터 값 데이터셋 삽입
            util.DataSet.setValue(app, "dsDtlReply", 0, "RETE_CN", vsContent3);
            util.DataSet.setValue(app, "dsDtlReply", 0, "BBSCTT_ESNTAL_NO", vsBbsNo);
            vcfld.send(doDtlSave);
        } else { // 변경사항이 없을때 알림    
            util.Msg.alert(app, "INF-M006");
        }
    }
}

/*
 * "답변쓰기" 버튼(btnReply2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReply2Click(e){
    var btnReply2 = e.control;
    var num = app.lookup("dmDtlParam").getValue("NUM"); // 1:게시글, 2:답변
    var consttId = app.lookup("cmb1").value;
    var logId = util.Auth.getUserInfo(app, "USER_ID");
    if(num == 2) { 
       util.Msg.alert(app, "답변이 이미 작성되었습니다."); 
        return false;   //답글일경우 false처리
    }else{   
        if(consttId !== logId){   // 할당받은 상담원이 아닌경우 false 처리
            util.Msg.alert(app, "답변쓰기는 할당받은 상담원 권한입니다.");  
            return false;   //답글일경우 false처리
        }else{
            util.Submit.send(app, "subReOnload", function(){        
            util.DataMap.setValue(app, "dmDtlParam", "NUM", 2);
            setDtlCrud("RESCREATE");
            });
        }    
      }
}    

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    //사용자 역할 구분 체크
    var logId = util.Auth.getUserInfo(app, "USER_ID");                       /* 사용자아이디 */
    var RoleCd = util.DataMap.getValue(app, "dmRoleCd", "loginRoleCd");
    if ( RoleCd == 1 || RoleCd == 2 || RoleCd == 3  ) {  // 관리자 (1,2),  상담원 (3)
    
        //게시글 삭제
        var num = app.lookup("dmDtlParam").getValue("NUM");
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            if(num ==1){        
                util.DataSet.deleteRow(app, "dsBoardList", 0);
            }else{
                var bbscNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
                var ReteNo = util.DataMap.getValue(app, "dmDtlParam", "RETE_ESNTAL_NO");
                util.DataSet.setValue(app, "dsDtlReply", 0, "BBSCTT_ESNTAL_NO", bbscNo);
                util.DataSet.setValue(app, "dsDtlReply", 0, "RETE_ESNTAL_NO", ReteNo);
                util.DataSet.deleteRow(app, "dsDtlReply", 0);
            }
            doDtlSave("DELETE");
        });
     } else{ // 그 외 사용자------
        util.Msg.alert(app, "삭제 권한이 없는 사용자 입니다."); 
     }        
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    console.log("onBtnRestoreClick....");
    var btnRestore = e.control;
    var num = app.lookup("dmDtlParam").getValue("NUM"); // 1:게시글, 2:답글
    if(num == 1){
        setDtlCrud("BRDREAD");
    }else{
        setDtlCrud("RESREAD");
    }

   
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
    var dti2 = e.control;
//    util.Submit.send(app, "subInsertCounselor", function(){
//        app.lookup("cmb3").redraw();
//    });

    counselorlist();
}

function counselorlist(){
    var ymd = app.lookup("dti2").value.substr(0, 8);
    util.DataMap.setValue(app, "dmCouns", "WORK_YMD", ymd);
    util.Submit.send(app, "subInsertCounselor", function(){
        app.lookup("grpBoardDtl").redraw();
    });
}

/*
 * "설문결과" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    var initValue = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
    var initValue = {
        BBSCTT_ESNTAL_NO: util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO"),
        BBSCTT_TYPE_SE_CD: "03",
    }
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttPopup", "설문결과" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    }, initValue);   
}

/*
 * "CYS-NET연계" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click2(e){
    var btn16 = e.control;
    var data={
         type : "READ",
         LINK_BBSCTT_ESNTAL_NO  : util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),    /* 게시글고유번호 */
         LINK_TYPE_SE_CD        : "03" ,                                                               /* 게시글유형구분코드 */
         LINK_RETE_ESNTAL_NO    : util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),    /* 답글고유번호 */
         LINK_USER_ID           : util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID")            /* 사용자 아이디 */
      }
     console.log("voData : ", data);
//     openlink(data); 
     
    util.openMainMenu(app, "app/itgcm/linkmng/outsd/linkTrprRqst", "사례대상자 의뢰 요청", function( /*cpr.controls.EmbeddedApp */ pcEmb){
        if (typeof pcEmb.isFloated == "function") {
             pcEmb.ready(function() {
                 pcEmb.setAppProperties({
                     "data" : data,
                     "rtnVal" : function(mParam){
                         alert(mParam);
                     }
                 });
             })
         } else {
             pcEmb.setAppProperties({
                 "data" : data,
                 "rtnVal" : function(mParam){
                     alert(mParam);
                 }
             });
         }
     });
}

/*
 * "메일발송" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e){
    var btn18 = e.control;
     openlink_mail();                  
}

/*
 * "문자발송" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e){
    var btn19 = e.control;
    var data={
         type : "READ",
         LINK_BBSCTT_ESNTAL_NO  : util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),    /* 게시글고유번호 */
         LINK_TYPE_SE_CD        : "03" ,                                                               /* 게시글유형구분코드 */
         LINK_RETE_ESNTAL_NO    : util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),    /* 답글고유번호 */
      }
     console.log("voMailData : ", data);
     openlink_sms(data);
 
}

/*
 * "상담이력" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsList", "연계상담 게시판" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}

/*
 * "설문결과" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    var initValue = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttPopup", "설문결과" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    }, initValue);   
}

/*
 * "상담이력" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click2(e){
    var btn4 = e.control;
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsList", "연계상담 게시판" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}

/*
 * "메모" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    // var btn7 = e.control;
    // var vcGrp = app.lookup("grpBoardDtl").getLayout();
    // if(vcGrp.isRowVisible(7)){
    //     vcGrp.setRowVisible(7, false);
    // }else{        
    //     vcGrp.setRowVisible(7, true);
    // }
}



//exports.evdyDscsnList = evdyDscsnList;
//function evdyDscsnList(param){
//	//console.log("evdyDscsnList fn call~!");
//	var boardNo = param.BoardEumNo;
//	
//	if(boardNo != undefined && boardNo != null){
//		app.lookup("dmDtlParam").setValue("BBSCTT_ESNTAL_NO", boardNo);
//		app.lookup("dmDtlParam").setValue("NUM", 1);
//		app.lookup('btnList').visible = false;
//		app.lookup('appheader').visible = false;
//		doDtlList();
//	}
//}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    
    app.lookup("dsBoardList").setValue(0, "USER_ID", cmb3.value);
    app.lookup("dsBoardList").setValue(0, "WORK_YMD", app.lookup("dti2").value );
}

/*
 * "저장" 버튼(btn8)에서 value-change 이벤트 발생 시 호출.
 * Button의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onBtn8ValueChange(e){
    var btn8 = e.control;
    //////////////////////////////////////////////////////////////////
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb13SelectionChange(e){
    var cmb13 = e.control;
    
    app.lookup("cmb14").value = "";
    app.lookup("cmb15").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
    var cmb14 = e.control;
    
    app.lookup("cmb15").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb16SelectionChange(e){
    var cmb16 = e.control;
    
    app.lookup("cmb17").value = "";
    
}

function openlink(data){    
// 사례대상자의뢰번호 Update 
//    data.calll = function(prarm111){
//        //후처리
//        alert(prarm111);
//    };
   util.openMainMenu(app, "app/itgcm/linkmng/outsd/linkTrprRqst", "사례대상자 의뢰 요청", function(){
       
    }, data);                   
}

function openlink_mail(){    
// 메일전송여부 Update
    
    var vsDtlReply = app.lookup("dsDtlReply");
    var replyContent = vsDtlReply.getValue(0, "RETE_CN");
    var categoryVal = vsDtlReply.getValue(0, "CNCT_NTABRD_CTGRYB_SE_CD");
    var sessionVal = vsDtlReply.getValue(0, "SESN_MNG_NO");
    var categoryTitle = vsDtlReply.getValue(0, "CNCT_NTABRD_CTGRYB_NM");
    var currentSesnTitle = vsDtlReply.getValue(0, "CURR_SESN_NM");
    var nextSesnTitle = vsDtlReply.getValue(0, "NEXT_SESN_NM");
    var emailSendTerm = vsDtlReply.getValue(0, "EML_SNDNG_CYCL_DAYCNT");
    var sendContent = "";

    if ((categoryVal == "01" && sessionVal == "4") || (categoryVal == "02" && sessionVal == "4") || (categoryVal == "03" && sessionVal == "4") || (categoryVal == "04" && sessionVal == "3")) {
        
        sendContent = '<div style="width:650px; text-align:center; font-size:0.9rem; letter-spacing:-0.05em; line-height:1.5em; color:#414042; font-family:"Nanum Gothic",맑은 고딕,sans-serif;">'
                    + '<h2 class="logo"><img style="width:148.66px;" src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_eum_logo.png" /></h2>'
                    + '<div style="padding:40px 20px; text-align:left; border:5px solid #428bd8; border-radius:20px; background:url(http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_bg.png) 96% 26px no-repeat; background-size:140px auto;">'
                    + '<h4 style="margin-top:0; line-height:3rem; font-weight:normal; font-size:2rem;">온라인부모교육 <strong>이음-e</strong><br>안내메일</h4>'
                    + '<span style="display:block; width:40px; height:3px; margin-bottom:30px; background:#428bd8;"></span>'
                    + '안녕하세요.<br/>'
                    + '청소년사이버상담센터입니다.<br/><br/>'
                    + '전문상담자의 격려의 메시지가 도착했습니다^^<br/><br/>'
                    + '<table cellpadding="10" cellspacing="0" style="width:600px; padding:10px; font-size:0.8rem; border:1px solid #ddd; color:#414042">'
                    + '   <tr>'
                    + '       <td>'
                    + '           ' + replyContent
                    + '       </td>'
                    + '   </tr>'
                    + '</table><br/><br/>'
                    +  categoryTitle + ' 온라인부모교육을 ' + sessionVal + '회기까지 완료하신 것을 축하드립니다.<br/><br/>'
                    + '온라인부모교육 이음-e는 언제든지 1회기부터 다시 시작할 수 있으므로 언제든지 필요할 때 찾아주세요.<br/><br/>'
                    + '<p style="text-align:center;"><a href="https://www.cyber1388.kr:447/new_/counsel2_/youth/counseldata/e-um/eum_intro.asp" style="box-sizing:border-box; display:inline-block; min-width:200px; height:46px; padding:0 20px; margin:20px auto 30px auto; line-height:40px; text-align:center; font-weight:bold; font-size:1rem;color:#428bd8; border:3px solid #428bd8; border-radius:30px; text-decoration:none;"><strong style="color:#414042"> '+ '이음-e' + ' </strong> 바로가기 링크</a></p>'
                    + '<p style="margin-bottom:0;text-align:center; font-size:0.8rem;">자녀양육에 대한 고민은 사이버상담센터 채팅상담과.<br/>게시판상담을 이용하실 수 있습니다.'
                    + '<a href="http://www.cyber1388.kr" target="_blank" style="text-decoration:none; color:#428bd8">www.cyber1388.kr</a></p><br/>'
                    + '</div>'
                    + '<h6 class="logo"><img src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_kyci_logo.png" /></h6>'
                    + '</div>';
                    
    } else {
        
        sendContent = '<div style="width:650px; text-align:center; font-size:0.9rem; letter-spacing:-0.05em; line-height:1.5em; color:#414042; font-family:"Nanum Gothic",맑은 고딕,sans-serif;">'
                    + '<h2 class="logo"><img src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_eum_logo.png" style="width:148.66px;" /></h2>'
                    + '<div style="padding:40px 20px; text-align:left; border:5px solid #428bd8; border-radius:20px; background:url(http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_bg.png) 96% 26px no-repeat; background-size:140px auto;">'
                    + '<h4 style="margin-top:0; line-height:3rem; font-weight:normal; font-size:2rem;">온라인부모교육 <strong>이음-e</strong><br />'
                    + '안내메일</h4>'
                    + '안녕하세요.<br />'
                    + '청소년사이버상담센터입니다.<br />'
                    + '전문상담자의 격려의 메시지가 도착했습니다^^<br />'
                    + '&nbsp;'
                    + '<table cellpadding="10" cellspacing="0" style="width:600px; padding:10px; font-size:0.8rem; border:1px solid #ddd; color:#414042">'
                    + '   <tbody>'
                    + '       <tr>'
                    + '           <td>' + replyContent + '</td>'
                    + '       </tr>'
                    + '   </tbody>'
                    + '</table>'
                    + '<br />'
                    + '<br />'
                    + categoryTitle + ' <strong style="font-weight:bold; color:#428bd8;"> ' + currentSesnTitle.substr(4) + '</strong>를 이용하신지 <strong style="font-weight:bold; color:#428bd8;">' + emailSendTerm + '일</strong>이 지났습니다.<br />'
                    + '<b><a href="https://www.cyber1388.kr:447/new_/counsel2_/youth/counseldata/e-um/eum_intro.asp" style="font-weight:bold; color:#428bd8; text-decoration:none;" target="_blank">' + nextSesnTitle + ' 바로가기</a></b> </u>를 클릭하셔서 다음 프로그램을 이용해 주세요.<br />'
                    + '&nbsp;'
                    + '<p style="text-align:center;"><a href="https://www.cyber1388.kr:447/new_/counsel2_/youth/counseldata/e-um/eum_intro.asp" style="box-sizing:border-box; display:inline-block; min-width:200px; height:46px; padding:0 20px; margin:20px auto 30px auto; line-height:40px; text-align:center; font-weight:bold; font-size:1rem;color:#428bd8; border:3px solid #428bd8; border-radius:30px; text-decoration:none;"><strong style="color:#414042">' + nextSesnTitle + '</strong> 바로가기 링크</a></p>'
                    + '<p style="margin-bottom:0;text-align:center; font-size:0.8rem;">자녀양육에 대한 고민은 언제든지 사이버 채팅이나 게시판상담을 이용하실 수 있습니다.<br />'
                    + '<a href="http://www.cyber1388.kr" style="text-decoration:none; color:#428bd8" target="_blank">www.cyber1388.kr</a></p>'
                    + '</div>'
                    + '<h6 class="logo"><img src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_kyci_logo.png" /></h6>'
                    + '</div>';
                    
    }
                        
    // util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_CN")                    
    var data={
         type : "READ",
         LINK_BBSCTT_ESNTAL_NO  : util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),    /* 게시글고유번호 */
         LINK_TYPE_SE_CD        : "03" ,                                                               /* 게시글유형구분코드 */
         LINK_RETE_ESNTAL_NO    : util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_ESNTAL_NO"),    /* 답글고유번호 */
         LINK_RETE_CN           : sendContent,              /* 답글내용 */
         RECEIVER_FLNM          : util.DataSet.getValue(app, "dsDtlReply", 0, "BOARD_WRTR_NM"),
         RECEIVER_EMAIL         : util.DataSet.getValue(app, "dsDtlReply", 0, "WRTR_EMAIL"),
    }
    console.log("voMailData : ", data);
    app.lookup("dmMail").setValue("BBSCTT_ESNTAL_NO"    , util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"));
    app.lookup("dmMail").setValue("BBSCTT_TYPE_SE_CD"   , "03");
    app.lookup("dmMail").setValue("RETE_ESNTAL_NO"      , util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_ESNTAL_NO"));

//    util.openMainMenu(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송", function(){
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 1700, 760, function(e){
          var dialog = e.control;
//        var voRtrnVal = e.returnValue;
//        alert(voRtrnVal);
//        alert(dialog.returnValue);
        
        if (dialog.returnValue != null && dialog.returnValue == "success") {
            
//      alert("DDDD : " + dialog.returnValue);
        util.Submit.send(app, "subMailProcess", function(pbSuccess){
            if(pbSuccess){
                util.Msg.alert(app, "메일이 발송되었습니다."); 
            }
        });         
       }
    }, data);     
                                
}

function openlink_sms(data){    
// 문자전송여부 Update
   util.openMainMenu(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송", function(){
       
    }, data);
}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    //사용자 역할 구분 체크
    var logId = util.Auth.getUserInfo(app, "USER_ID");                       /* 사용자아이디 */
    var RoleCd = util.DataMap.getValue(app, "dmRoleCd", "loginRoleCd");
    
    console.log("logId UUUU1 ===>"+logId);
    console.log("RoleCd UUUU2 !!! ===>"+RoleCd);
    
    if ( RoleCd == 1 || RoleCd == 2  ) {  // 관리자 (1,2),  상담원 (3)
          
        console.log("UUUU3 역할구분 ===>"+RoleCd);
              
        
    //상담원 할달 저장    
        var consttId = app.lookup("cmb1").value.length;
        var txt = app.lookup("cmnAutoHeightTextarea1").value;
        console.log("consttId::"+consttId+"/txt::"+txt);
        
        if(consttId > 0){
            console.log("상담사할당");
            var ymd = app.lookup("dti2").value;
            var consttId = app.lookup("cmb1").value;
            var no = app.lookup("dsBoardList").getValue(0, "BBSCTT_ESNTAL_NO");
            var consttNo = app.lookup("dsBoardList").getValue(0, "INDEX_SN");
            
            if(consttNo != null && consttNo != ""){
                util.DataMap.setValue(app, "dmSaveCounselor", "INDEX_SN", consttNo);
            }
            
            util.DataMap.setValue(app, "dmSaveCounselor", "BBSCTT_ESNTAL_NO", no);
            util.DataMap.setValue(app, "dmSaveCounselor", "CONSTT_ID", consttId);
            util.DataMap.setValue(app, "dmSaveCounselor", "REG_DT", ymd);
            
            util.Submit.send(app, "subSaveCounselor", function(pbSuccess) {
                if(pbSuccess){                    
                   util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", no);
                   util.DataMap.setValue(app, "dmDtlParam", "NUM", 1);
                   doDtlList("save");
                }
                
            });
        }
    
   } else { // 그 외 사용자------
        console.log("UUUU4 역할구분 ===>"+RoleCd);
        util.Msg.alert(app, "상담자할당은 관리자 권한입니다."); 
   
   }  
    
}

/*
 * "메모저장" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){
    var btn2 = e.control;
    var txt = app.lookup("cmnAutoHeightTextarea1").value;
    
    if(txt != null && txt != ""){   
       console.log("메모저장");
       var no = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");   
       util.DataMap.setValue(app, "dmMemo", "CONSTT_ID", app.lookup("cmb1").value);         
       util.DataMap.setValue(app, "dmMemo", "MEMO_NM", app.lookup("cmnAutoHeightTextarea1").value);
       util.DataMap.setValue(app, "dmMemo", "BBSCTT_ESNTAL_NO", no);
             
       util.Submit.send(app, "subInsertMemo", function(pbSuccess){
            if(pbSuccess){
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", no);
                    util.DataMap.setValue(app, "dmDtlParam", "NUM", 1);
            
                    doDtlList("save");
                }
                
            });
                
     } 
    
 }

/*
 * "메모" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click3(e){
    var btn7 = e.control;
    
    var vcGrp = app.lookup("grpBoardDtl").getLayout();
    if(vcGrp.isRowVisible(7)){
        vcGrp.setRowVisible(7, false);
    }else{        
        vcGrp.setRowVisible(7, true);
    }
 
 }

exports.callBackParam = callBackParam;
/**
 * 센터 의뢰 returnValue
 * @param pbSuccess - 성공 여부
 */
function callBackParam(pbSuccess){
    
    // SRVC_PVSN_RQST_NO
    alert(pbSuccess + "성공");
}
