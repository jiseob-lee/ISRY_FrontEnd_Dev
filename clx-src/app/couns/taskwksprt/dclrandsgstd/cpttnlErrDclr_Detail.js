/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } 
            else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            //doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 * 상세보기 버튼을 눌렀을 때 가장 먼저 발생.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var vcGrpCont = app.lookup("grp7"); // HTML 에디터
    //     // html스니펫, 에디터 전환 
   vcGrpCont.getLayout().setRowVisible(0, false); // 
   vcGrpCont.getLayout().setRowVisible(1, true);
   util.Control.setVisible(app, false, ["btnSave"]);// 저장버튼 지우기 
    
    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
         //app.lookup("ipb1").value = "IP : " + util.DataMap.getValue(app, "dmSearch", "userIp");
         //app.lookup('ipb1').value = userName;
         
       
         
        //util.Control.redraw(app, "grp");
        console.log(voInitValue.data.BBSCTT_ESNTAL_NO); // 게시판 번호를 받아온 것이다. ex) 231932
       // util.DataSet.setValue(app, "dsList", 0,"BBSCTT_ESNTAL_NO", voInitValue.data.BBSCTT_ESNTAL_NO);
        util.DataMap.setValue(app, "dmSearch", "BBSCTT_ESNTAL_NO", voInitValue.data.BBSCTT_ESNTAL_NO);
        
        
        
         util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
               util.Control.redraw(app, "grpData");
                 // 게시글 제목
                 app.lookup("ipb4").value = voInitValue.data.BBSCTT_TTL_NM;  
                 // 작성자
                 app.lookup("ipb2").value = voInitValue.data.WRTR_ID;
                 // 작성일자
                 app.lookup("ipb3").value = voInitValue.data.FRST_REG_DT;
            }
        });
        
        
        
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        
    }
}



/*
 * "작성취소" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    app.close();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
      var btnDtlClose = e.control;
    
    app.close();
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    var vcGrpCont = app.lookup("grp7"); // HTML 에디터
    
    vcGrpCont.getLayout().setRowVisible(1, false); // 
    vcGrpCont.getLayout().setRowVisible(0, true); // HTML 에디터 보여주기    
    util.Control.setVisible(app, true, ["btnSave"]);// 저장버튼 보여주기
    util.Control.setVisible(app, false, ["btnRevise"]);// 수정버튼 지우기 
    
    var vcEditer = app.lookup("cmnHtmlEditor2");    // html 에디터이다.
    var vsSeltContVal = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_CN"); // 게시글 내용 얻기
    
    // 수정시 editor에 데이터를 삽입
    // 렌더링 완료 후 동작(에디터 load 이후)
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        vcEditer.setValue(vsSeltContVal);
    });
    
    util.Control.setReadOnly(app, false, "ipb4"); // 게시글 제목을 작성할 수 있게 변경한다.
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    var voInitValue = app.getHostProperty("initValue");
    util.DataSet.setValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO", voInitValue.data.BBSCTT_ESNTAL_NO); // 게시글 번호 
    util.DataSet.deleteRow(app, "dsList", 0);
    doSave();
    
    app.close();
}

/*
 * "답변쓰기" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    
}

/*
 * "출력" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e){
    var btnAdd3 = e.control;
    var cmb1 = e.control;
    
    var newVal = e.newSelection[0].value;
    if(newVal == "grpBoardDtl"){
        app.lookup("btnAdd3").etcPrintGrpId = e.newSelection[0].value;
    } else {
        app.lookup("btnAdd3").printContents = e.newSelection[0].value;
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        console.log("들어왔다."); 
        console.log(voInitValue.data.BBSCTT_ESNTAL_NO); // 게시판 번호를 받아온 것이다. ex) 231932
        // util.DataSet.setValue(app, "dsList", 0,"BBSCTT_ESNTAL_NO", voInitValue.data.BBSCTT_ESNTAL_NO);
        util.DataMap.setValue(app, "dmSearch", "BBSCTT_ESNTAL_NO", voInitValue.data.BBSCTT_ESNTAL_NO);
    }
  
    // 입력 프리폼 유효성 체크
    //if (!util.validate(app, "grpData")) return false;
    
    // 에디터값 변경사항 체크(에디터 사용시에만 적용)
    var vcEditer = app.lookup("cmnHtmlEditor2");
    var vsContent = vcEditer.getValue();    // html 에디터 값 얻기
//    var BRTH_YMD = app.lookup("ipb6");
//    var BRTH_YMDContent = BRTH_YMD.value;    // 출생년도

    var SXDC_SE_CD = app.lookup("ipb7");
    var SXDC_SE_CDContent = SXDC_SE_CD.value;    // 성별
    if(SXDC_SE_CD.value == "남자"){
        SXDC_SE_CD.value = "M";
    }
    else{   // SXDC_SE_CD.value == "여자"
        SXDC_SE_CD.value = "F";
    }
    
    var vsBeforeCn = util.DataSet.getValue(app, "dsList", 0, "BBSCTT_CN"); // 게시글 내용 얻기;
    
    
    if (vsContent == vsBeforeCn) {
        // 입력 프리폼 변경사항 체크(프리폼에 데이터셋 바인딩시 동작)
        if (!util.FreeForm.isModified(app, "grpData", "MSG")) return false;
    } else {
        // 저장시 에디터 값 데이터셋 삽입
        //util.DataSet.setValue(app, "dsList", 0, "BBSCTT_CN", vsContent);  BBSCTT_CN
//        util.DataMap.setValue(app, "dmSearch", "BRTH_YMD", BRTH_YMDContent); // 출생년도
//        util.DataMap.setValue(app, "dmSearch", "SXDC_SE_CD", SXDC_SE_CDContent); // 성별 (한글로 값을 집어넣고 DB에서는 F,M으로 저장시키기)
        util.DataSet.setValue(app, "dsList", 0, "BBSCTT_CN", vsContent); // 구분자는 데이터 셋만 존재한다.(게시글 내용)
        util.DataSet.setValue(app, "dsList", 0, "BBSCTT_ESNTAL_NO", voInitValue.data.BBSCTT_ESNTAL_NO); // 게시글 번호 
        doSave();   // 요청 파람 : dsList
    }
    app.close();
    
}
