/************************************************
 * @파일명 : mntrgReprts_reg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 9. 오전 10:07:58
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 10,Kim MyeongHee] 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grp2", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grp2")) return false;
    
    var dmReprtsReg = app.lookup("dmReprtsReg");
        
    util.Msg.confirm(app, "모니터링 보고서 관리 등록 하시겠습니까?", null, function(){
        // 저장 서브미션 호출
        util.Submit.send(app, "subReprtsInsert", function(pbSuccess){
            
            var retVal = app.lookup("subReprtsInsert").getMetadata("retVal");
            
            if( pbSuccess && retVal == 1 ){//등록성공  
            
                util.Msg.notify(app, "INF-M000", "등록 되었습니다."); 
                app.close();
                
            } else if ( pbSuccess && retVal == 0 ){//실패 이미 등록된 데이터가 았습니다.
            
                util.Msg.alert(app, "동일한 등록일이 존재 합니다.", null, null, '등록 실패 안내');
                
            } else {
                
                util.Msg.alert(app, "Error 발생.", null, null, '등록 실패 안내');
                
            }
                 
            //doList("save");
            //util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
             
        });
        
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

    var dmReprtsReg = app.lookup("dmReprtsReg");
    
    var userId = util.Auth.getUserInfo(app, "USER_ID");
    var userNm = util.Auth.getUserInfo(app, "USER_NM");
    
    dmReprtsReg.setValue("WRTR_ID", userId);
    dmReprtsReg.setValue("WRTR_NM", userNm);
    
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
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
//function onComSearchInput1Search(e){
//    var comSearchInput1 = e.control;
//    
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 760, function(e){
//        
//        var dialog = e.control;
//        var retValue = dialog.returnValue;
//    //    var retValue = comSearchInput1.returnValue;
//    //    console.log("retValue ::::::::::: " + retValue);
//         
//        /*
//         * returnValue 처리
//         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
//         */        
//        if(!ValueUtil.isNull(retValue)){
//            
//            var consttNm = retValue.getValue("FLNM"); //담당자 이름        
//    //        var dsPicList = app.lookup("dsPicList");
//            var dmReprtsReg = app.lookup("dmReprtsReg");
//            
//    //        console.log("USER_ID ::::::::::: " + retValue.getValue("USER_ID"));        
//    //        dsPicList.setValue(0, "CONSTT_ID", retValue.getValue("USER_ID"));
//            dmReprtsReg.setValue("WRTR_ID", retValue.getValue("USER_ID"));
//             
//            app.lookup("comSearchInput1").value = consttNm;
//            app.lookup("grpData").redraw();  
//        }  
//    });
//}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    // 유효성 검사
    var vcEftvnsCol = [
        "opt1"
        , "dtiCrtYmd"
    ]; 
    
    for(var i in vcEftvnsCol) {
        
        var vcEftvnsVal = util.Control.getValue(app, vcEftvnsCol[i]);
        
        if(vcEftvnsVal == undefined || vcEftvnsVal == null || vcEftvnsVal == "") {
            
            var noInputId = app.lookup(vcEftvnsCol[i]);
            util.Msg.alert(app, "[" + noInputId["fieldLabel"] + "] 을 입력하지 않았습니다.", null, function(){
            }, "항목 미입력");
            return;
            
        } 
        
    } 
    
    doSave();
} 

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */  
function onSearchinput1Click(e){
    var comSearchInput1 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 검색", 940, 760, function(e){
    
        var dialog = e.control;
        var retValue = dialog.returnValue;
    //    var retValue = comSearchInput1.returnValue;
    //    console.log("retValue ::::::::::: " + retValue);
         
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(retValue)){
            
            var consttNm = retValue.getValue("FLNM"); //담당자 이름        
    //        var dsPicList = app.lookup("dsPicList");
            var dmReprtsReg = app.lookup("dmReprtsReg");
            
    //        console.log("USER_ID ::::::::::: " + retValue.getValue("USER_ID"));        
    //        dsPicList.setValue(0, "CONSTT_ID", retValue.getValue("USER_ID"));
            dmReprtsReg.setValue("WRTR_ID", retValue.getValue("USER_ID"));
             
            app.lookup("comSearchInput1").value = consttNm;
            app.lookup("grpData").redraw();  
        }  
    });
}