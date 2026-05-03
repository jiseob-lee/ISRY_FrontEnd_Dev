/************************************************
 * @파일명 : evlparMng_reg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 1:28:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-15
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
            }else{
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
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSave", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });

    var dmEvfoAdding = app.lookup("dmEvfoAdding");  
    var voInitValue = app.getHostProperty("initValue");
    dmEvfoAdding.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
    
    console.log("EVFO_MNG_SN 000::::: " + dmEvfoAdding.getValue("EVFO_MNG_SN"));
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveEvfoAdding", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
            app.close();
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    var dmEvfoAdding = app.lookup("dmEvfoAdding");    
        dmEvfoAdding.setValue("RLVT_YR", voInitValue["RLVT_YR"]);                   // 해당년도
        dmEvfoAdding.setValue("EVL_GROUP_SE_CD", voInitValue["EVL_GROUP_SE_CD"]);   // 평가그룹    
        dmEvfoAdding.setValue("EVL_TME_SE_CD", voInitValue["EVL_TME_SE_CD"]);       // 회차선택
        dmEvfoAdding.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
        
        console.log("voInitValue 111 ::::: " + voInitValue["mode"]);
        console.log("voInitValue 222 ::::: " + voInitValue["RLVT_YR"]);
        console.log("voInitValue 333 ::::: " + voInitValue["EVL_GROUP_SE_CD"]);
        console.log("voInitValue 444 ::::: " + voInitValue["EVL_TME_SE_CD"]);
        console.log("voInitValue 555 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        
         // 조회 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
                console.log("CHTT_BGNG_YMD 결과 ::::: " + dmEvfoAdding.getValue("CHTT_BGNG_YMD"));
                
                if(dmEvfoAdding.getValue("CHTT_BGNG_YMD") != null){
                    dmEvfoAdding.setValue("chk1", "Y");
                }
                if(dmEvfoAdding.getValue("NTABRD_BGNG_YMD") != null){
                    dmEvfoAdding.setValue("chk2", "Y");
                }
                if(dmEvfoAdding.getValue("MSNGR_BGNG_YMD") != null){
                    dmEvfoAdding.setValue("chk3", "Y");
                }
                
                util.Control.redraw(app, "grpData");
            }
        }); 
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    }
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close();
    
}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    console.log("저장버튼 클릭 시작 :::::" );
    
    doSave();
    
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;    
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e){
    var cbx2 = e.control;
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx3ValueChange(e){
    var cbx3 = e.control;
}
